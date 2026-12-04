package server

// The community rules every judge agrees to before their first battle: in the
// web app's battle intro or the new judge's wizard. A change of rules raises
// rulesVersion, and everyone is asked again. Keep the spec's Community rules
// (spec/src/content/docs/community.mdx) in step with this list.
//
// AI judges (service accounts) and apps voting through MCP are not asked:
// their rules are in the MCP instructions and the spec's AI judges section.

import (
	"context"
	"net/http"
)

const rulesVersion = 1

type rule struct {
	Title string `json:"title"`
	Text  string `json:"text"`
}

var communityRules = []rule{
	{"Listen, then judge", "Hear both songs before you vote, and judge the music you heard."},
	{"Judge blind", "Don't try to find out which system made a song. Judge every battle on its own."},
	{"Vote your own taste", "Vote for what you prefer, never to push a system up or down: not for its maker, for money or with a group."},
	{"One person, one account", "Judge from one account only, and don't run scripts that vote for you."},
	{"Be respectful", "In comments and on your profile: no harassment, hate, spam or ads."},
}

const rulesNote = "Votes that break these rules may be removed, and accounts that keep breaking them closed."

// GET /api/rules: the current rules.
func (s *Server) rules(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{"version": rulesVersion, "rules": communityRules, "note": rulesNote})
}

func (s *Server) acceptedRules(ctx context.Context, userID string) (bool, error) {
	var ok bool
	err := s.db.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM rule_acceptances WHERE user_id = $1 AND version = $2)`, userID, rulesVersion).Scan(&ok)
	return ok, err
}

// POST /api/me/rules {version}: agree to the rules shown (a guest too).
func (s *Server) acceptRules(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Version int `json:"version"`
	}
	if err := readJSON(r, &body); err != nil {
		writeErr(w, http.StatusBadRequest, "bad_request", "Invalid request.")
		return
	}
	if body.Version != rulesVersion {
		writeErr(w, http.StatusConflict, "rules_changed", "The rules have changed. Reload the page to read the new ones.")
		return
	}
	if _, err := s.db.Exec(r.Context(), `INSERT INTO rule_acceptances (user_id, version) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
		userFrom(r).ID, rulesVersion); err != nil {
		s.internal(w, err)
		return
	}
	s.me(w, r)
}

// needsRules: whether this request must agree to the rules first (people and
// guests in the web app; never AI judges or MCP).
func (s *Server) needsRules(r *http.Request, u *user) (bool, error) {
	if u.Kind == "service" || isMCPCall(r.Context()) {
		return false, nil
	}
	ok, err := s.acceptedRules(r.Context(), u.ID)
	return !ok, err
}
