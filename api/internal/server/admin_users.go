package server

import (
	"crypto/rand"
	"net/http"
	"regexp"
	"strings"
	"time"
)

// The Users page: every account, people and AI judges. Editors create service
// accounts here, one per model that judges through an agent (its username names
// the model, e.g. gpt-6.2-sol), and give each one or more API keys. A key is
// shown once, when it is made; only its hash is kept.

type adminKey struct {
	ID         string     `json:"id"`
	Prefix     string     `json:"prefix"`
	CreatedAt  time.Time  `json:"createdAt"`
	LastUsedAt *time.Time `json:"lastUsedAt"`
	RevokedAt  *time.Time `json:"revokedAt"`
}

type adminUser struct {
	ID         string     `json:"id"`
	Username   string     `json:"username"`
	Kind       string     `json:"kind"`
	Note       string     `json:"note"`
	Admin      bool       `json:"admin"`
	CreatedAt  time.Time  `json:"createdAt"`
	Votes      int        `json:"votes"`
	LastVoteAt *time.Time `json:"lastVoteAt"`
	Passkeys   int        `json:"passkeys"`
	Keys       []adminKey `json:"keys"`
}

// Service usernames name a model, so they may hold dots (gpt-6.2-sol) and run longer.
var serviceNameRe = regexp.MustCompile(`^[a-z0-9](?:[a-z0-9._-]{1,38})[a-z0-9]$`)

func validateServiceName(name string) string {
	switch {
	case len(name) < 3 || len(name) > 40:
		return "Use 3 to 40 characters."
	case !serviceNameRe.MatchString(name):
		return "Use lowercase letters, digits, '.', '-' and '_', starting and ending with a letter or digit."
	case strings.Contains(name, "..") || strings.Contains(name, "--") || strings.Contains(name, "__"):
		return "Avoid repeated '.', '-' or '_'."
	case reserved[name]:
		return "That name is reserved."
	}
	return ""
}

func (s *Server) adminUsers(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	rows, err := s.db.Query(ctx, `SELECT u.id::text, u.username, u.kind, u.note, u.is_admin, u.created_at,
			(SELECT count(*) FROM battles b WHERE b.user_id = u.id AND b.voted_at IS NOT NULL),
			(SELECT max(voted_at) FROM battles b WHERE b.user_id = u.id),
			(SELECT count(*) FROM credentials c WHERE c.user_id = u.id)
		FROM users u ORDER BY u.kind DESC, u.created_at`)
	if err != nil {
		s.internal(w, err)
		return
	}
	users := []adminUser{}
	idx := map[string]int{}
	for rows.Next() {
		u := adminUser{Keys: []adminKey{}}
		if err := rows.Scan(&u.ID, &u.Username, &u.Kind, &u.Note, &u.Admin, &u.CreatedAt, &u.Votes, &u.LastVoteAt, &u.Passkeys); err != nil {
			rows.Close()
			s.internal(w, err)
			return
		}
		idx[u.ID] = len(users)
		users = append(users, u)
	}
	rows.Close()
	krows, err := s.db.Query(ctx, `SELECT id::text, user_id::text, prefix, created_at, last_used_at, revoked_at
		FROM api_keys ORDER BY created_at`)
	if err != nil {
		s.internal(w, err)
		return
	}
	defer krows.Close()
	for krows.Next() {
		var k adminKey
		var uid string
		if err := krows.Scan(&k.ID, &uid, &k.Prefix, &k.CreatedAt, &k.LastUsedAt, &k.RevokedAt); err != nil {
			s.internal(w, err)
			return
		}
		if i, ok := idx[uid]; ok {
			users[i].Keys = append(users[i].Keys, k)
		}
	}
	if err := krows.Err(); err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, http.StatusOK, users)
}

// insertKey stores a new key for a user and returns it in full, the only time it is seen.
func (s *Server) insertKey(r *http.Request, userID string) (string, adminKey, error) {
	key := newAPIKey()
	k := adminKey{Prefix: key[:len(apiKeyPrefix)+6]}
	err := s.db.QueryRow(r.Context(), `INSERT INTO api_keys (user_id, key_hash, prefix) VALUES ($1, $2, $3)
		RETURNING id::text, created_at`, userID, hashToken(key), k.Prefix).Scan(&k.ID, &k.CreatedAt)
	return key, k, err
}

func (s *Server) adminCreateService(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Username string `json:"username"`
		Note     string `json:"note"`
	}
	if err := readJSON(r, &body); err != nil {
		writeErr(w, http.StatusBadRequest, "bad_request", "Invalid request.")
		return
	}
	name := strings.ToLower(strings.TrimSpace(strings.TrimPrefix(strings.TrimSpace(body.Username), "@")))
	if msg := validateServiceName(name); msg != "" {
		writeErr(w, http.StatusBadRequest, "username", msg)
		return
	}
	note := strings.TrimSpace(body.Note)
	if len(note) > 200 {
		writeErr(w, http.StatusBadRequest, "note", "Keep the note under 200 characters.")
		return
	}
	waid := make([]byte, 32) // never used: service accounts have no passkeys
	if _, err := rand.Read(waid); err != nil {
		s.internal(w, err)
		return
	}
	var id string
	err := s.db.QueryRow(r.Context(), `INSERT INTO users (username, webauthn_id, kind, note)
		SELECT $1, $2, 'service', $3 WHERE NOT EXISTS (SELECT 1 FROM users WHERE lower(username) = lower($1))
		RETURNING id::text`, name, waid, note).Scan(&id)
	if isNotFound(err) {
		writeErr(w, http.StatusConflict, "username", "That username is taken.")
		return
	} else if err != nil {
		s.internal(w, err)
		return
	}
	key, k, err := s.insertKey(r, id)
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{"id": id, "username": name, "key": key, "keyInfo": k})
}

func (s *Server) adminCreateKey(w http.ResponseWriter, r *http.Request) {
	var kind string
	err := s.db.QueryRow(r.Context(), `SELECT kind FROM users WHERE id::text = $1`, r.PathValue("id")).Scan(&kind)
	if isNotFound(err) {
		writeErr(w, http.StatusNotFound, "not_found", "No such user.")
		return
	} else if err != nil {
		s.internal(w, err)
		return
	}
	if kind != "service" {
		writeErr(w, http.StatusBadRequest, "not_service", "Only service accounts have API keys.")
		return
	}
	key, k, err := s.insertKey(r, r.PathValue("id"))
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{"key": key, "keyInfo": k})
}

func (s *Server) adminRevokeKey(w http.ResponseWriter, r *http.Request) {
	tag, err := s.db.Exec(r.Context(), `UPDATE api_keys SET revoked_at = now() WHERE id::text = $1 AND revoked_at IS NULL`, r.PathValue("id"))
	if err != nil {
		s.internal(w, err)
		return
	}
	if tag.RowsAffected() == 0 {
		writeErr(w, http.StatusNotFound, "not_found", "No such active key.")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
