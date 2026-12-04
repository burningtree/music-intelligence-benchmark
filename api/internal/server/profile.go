package server

// The judge profile: four optional questions asked after signing up and
// editable in Settings. Answers are stable ids from a versioned questionnaire,
// never free text, so votes can later be compared by who cast them. Every
// save is kept (judge_profiles); answers are private unless the judge chooses
// to show them on their profile; the first answer to each question earns its
// achievement.

import (
	"encoding/json"
	"net/http"
	"net/url"
	"reflect"
	"slices"
	"strings"
)

const questionnaire = "judge-v1"

type option struct {
	ID    string `json:"id"`
	Label string `json:"label"`
}

type question struct {
	ID          string   `json:"id"`
	Title       string   `json:"title"`
	Multi       bool     `json:"multi"`
	Options     []option `json:"options"`
	Achievement string   `json:"achievement"`
}

var judgeQuestions = []question{
	{ID: "music", Title: "How would you describe yourself?", Multi: true, Achievement: "profile.music", Options: []option{
		{"enthusiast", "Music enthusiast"}, {"casual", "Casual listener"}, {"musician", "Musician or singer"},
		{"producer", "Music producer"}, {"dj", "DJ"}, {"engineer", "Audio engineer"},
		{"industry", "Music industry professional"}, {"researcher", "Music researcher"},
	}},
	{ID: "creating", Title: "Do you make music?", Achievement: "profile.creating", Options: []option{
		{"none", "No"}, {"beginner", "As a beginner"}, {"hobbyist", "As a hobby"}, {"professional", "Professionally"},
	}},
	{ID: "genres", Title: "Which genres do you enjoy?", Multi: true, Achievement: "profile.genres", Options: []option{
		{"pop", "Pop"}, {"rock", "Rock"}, {"hiphop", "Hip-hop"}, {"electronic", "Electronic"}, {"jazz", "Jazz"},
		{"classical", "Classical"}, {"metal", "Metal"}, {"rnb", "R&B and soul"}, {"folk", "Folk"}, {"country", "Country"},
		{"latin", "Latin"}, {"soundtrack", "Film and game music"}, {"experimental", "Experimental"}, {"other", "Other"},
	}},
	{ID: "ai", Title: "How familiar is AI-generated music to you?", Achievement: "profile.ai", Options: []option{
		{"new", "New to it"}, {"listened", "I've listened to some"}, {"generated", "I've generated some myself"},
		{"regular", "I use AI music tools regularly"}, {"professional", "I work with AI music"},
	}},
}

type judgeProfile struct {
	Questionnaire string         `json:"questionnaire"`
	Questions     []question     `json:"questions"`
	Answers       map[string]any `json:"answers"`
	// Whether the questionnaire has been answered or dismissed (it is offered until then).
	Onboarded bool `json:"onboarded"`
	// Whether the answers show on the judge's public profile.
	Public bool `json:"public"`
	// Only after a save: achievements earned by it.
	Earned []achievementDef `json:"earned,omitempty"`
}

// cleanAnswers keeps known answers only: one id, or a list of ids, per question.
func cleanAnswers(in map[string]json.RawMessage) (map[string]any, bool) {
	out := map[string]any{}
	for _, q := range judgeQuestions {
		raw, ok := in[q.ID]
		if !ok || string(raw) == "null" {
			continue
		}
		valid := func(id string) bool {
			return slices.ContainsFunc(q.Options, func(o option) bool { return o.ID == id })
		}
		if q.Multi {
			var ids []string
			if json.Unmarshal(raw, &ids) != nil {
				return nil, false
			}
			kept := []string{}
			for _, o := range q.Options { // in the questionnaire's order, once each
				if slices.Contains(ids, o.ID) {
					kept = append(kept, o.ID)
				}
			}
			if len(kept) != len(slices.Compact(slices.Sorted(slices.Values(ids)))) {
				return nil, false
			}
			if len(kept) > 0 {
				out[q.ID] = kept
			}
			continue
		}
		var id string
		if json.Unmarshal(raw, &id) != nil || (id != "" && !valid(id)) {
			return nil, false
		}
		if id != "" {
			out[q.ID] = id
		}
	}
	return out, true
}

func (s *Server) loadProfile(r *http.Request, u *user) (judgeProfile, error) {
	p := judgeProfile{Questionnaire: questionnaire, Questions: judgeQuestions, Answers: map[string]any{}}
	var raw []byte
	err := s.db.QueryRow(r.Context(), `SELECT u.onboarded_at IS NOT NULL, u.profile_public,
			(SELECT answers FROM judge_profiles WHERE user_id = u.id ORDER BY created_at DESC, id DESC LIMIT 1)
		FROM users u WHERE u.id = $1`, u.ID).Scan(&p.Onboarded, &p.Public, &raw)
	if err == nil && raw != nil {
		err = json.Unmarshal(raw, &p.Answers)
	}
	return p, err
}

func forbidProfile(w http.ResponseWriter, u *user) bool {
	if u.Kind == "person" {
		return false
	}
	writeErr(w, http.StatusForbidden, "not_person", "Only registered judges have a judge profile.")
	return true
}

// GET /api/me/profile: the questions and this judge's current answers.
func (s *Server) myProfile(w http.ResponseWriter, r *http.Request) {
	u := userFrom(r)
	if forbidProfile(w, u) {
		return
	}
	p, err := s.loadProfile(r, u)
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, http.StatusOK, p)
}

// PUT /api/me/profile {answers?, done?}: save answers (a new snapshot when they
// changed) and earn the achievements of newly answered questions; done marks
// the questionnaire answered or dismissed, so it is no longer offered.
func (s *Server) saveProfile(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Answers map[string]json.RawMessage `json:"answers"`
		Done    bool                       `json:"done"`
		Public  *bool                      `json:"public"`
	}
	if err := readJSON(r, &body); err != nil {
		writeErr(w, http.StatusBadRequest, "bad_request", "Invalid request.")
		return
	}
	u := userFrom(r)
	if forbidProfile(w, u) {
		return
	}
	ctx := r.Context()
	earned := []achievementDef{}
	if body.Answers != nil {
		answers, ok := cleanAnswers(body.Answers)
		if !ok {
			writeErr(w, http.StatusBadRequest, "bad_answer", "Unknown answer.")
			return
		}
		cur, err := s.loadProfile(r, u)
		if err != nil {
			s.internal(w, err)
			return
		}
		// Compare as JSON, the form they are stored in.
		was, _ := json.Marshal(cur.Answers)
		now, _ := json.Marshal(answers)
		var a, b any
		_ = json.Unmarshal(was, &a)
		_ = json.Unmarshal(now, &b)
		if !reflect.DeepEqual(a, b) {
			if _, err := s.db.Exec(ctx, `INSERT INTO judge_profiles (user_id, questionnaire, answers) VALUES ($1, $2, $3)`,
				u.ID, questionnaire, now); err != nil {
				s.internal(w, err)
				return
			}
		}
		for _, q := range judgeQuestions {
			if _, ok := answers[q.ID]; !ok {
				continue
			}
			got, err := s.award(ctx, u.ID, q.Achievement)
			if err != nil {
				s.internal(w, err)
				return
			}
			if got != nil {
				earned = append(earned, *got)
			}
		}
	}
	if body.Public != nil {
		if _, err := s.db.Exec(ctx, `UPDATE users SET profile_public = $1 WHERE id = $2`, *body.Public, u.ID); err != nil {
			s.internal(w, err)
			return
		}
	}
	if body.Done {
		if _, err := s.db.Exec(ctx, `UPDATE users SET onboarded_at = coalesce(onboarded_at, now()) WHERE id = $1`, u.ID); err != nil {
			s.internal(w, err)
			return
		}
	}
	p, err := s.loadProfile(r, u)
	if err != nil {
		s.internal(w, err)
		return
	}
	p.Earned = earned
	writeJSON(w, http.StatusOK, p)
}

// aboutAnswer is one answered question as a public profile shows it.
type aboutAnswer struct {
	Question string   `json:"question"`
	Answers  []string `json:"answers"` // option labels
}

// publicAnswers: the judge's current answers in words, when they chose to
// show them (nil otherwise).
func (s *Server) publicAnswers(r *http.Request, userID string) ([]aboutAnswer, error) {
	var public bool
	var raw []byte
	err := s.db.QueryRow(r.Context(), `SELECT u.profile_public,
			(SELECT answers FROM judge_profiles WHERE user_id = u.id ORDER BY created_at DESC, id DESC LIMIT 1)
		FROM users u WHERE u.id = $1`, userID).Scan(&public, &raw)
	if err != nil || !public || raw == nil {
		return nil, err
	}
	var answers map[string]any
	if err := json.Unmarshal(raw, &answers); err != nil {
		return nil, err
	}
	out := []aboutAnswer{}
	for _, q := range judgeQuestions {
		var ids []string
		switch v := answers[q.ID].(type) {
		case string:
			ids = []string{v}
		case []any:
			for _, x := range v {
				if id, ok := x.(string); ok {
					ids = append(ids, id)
				}
			}
		}
		labels := []string{}
		for _, o := range q.Options {
			if slices.Contains(ids, o.ID) {
				labels = append(labels, o.Label)
			}
		}
		if len(labels) > 0 {
			out = append(out, aboutAnswer{Question: q.Title, Answers: labels})
		}
	}
	return out, nil
}

// ── links ─────────────────────────────────────────────────────

const maxLinks = 6

// cleanLinks accepts web addresses, adding https:// when the scheme is left
// out, and drops repeats; ok is false for anything that is not an http(s) URL.
func cleanLinks(in []string) ([]string, string) {
	out := []string{}
	for _, l := range in {
		l = strings.TrimSpace(l)
		if l == "" {
			continue
		}
		if !strings.Contains(l, "://") {
			l = "https://" + l
		}
		u, err := url.Parse(l)
		if err != nil || (u.Scheme != "https" && u.Scheme != "http") || !strings.Contains(u.Hostname(), ".") || u.User != nil || len(l) > 300 {
			return nil, "That doesn't look like a web address: " + l
		}
		u.Host = strings.ToLower(u.Host)
		if s := u.String(); !slices.Contains(out, s) {
			out = append(out, s)
		}
	}
	if len(out) > maxLinks {
		return nil, "Add up to 6 links."
	}
	return out, ""
}

var tasteVisibilities = []string{"full", "aggregate", "hidden"}
