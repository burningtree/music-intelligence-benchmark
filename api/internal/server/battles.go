package server

import (
	"encoding/json"
	"math/rand/v2"
	"net/http"
	"slices"
	"time"
)

// Matchmaking rules (see spec: listening arena):
//   - both outputs answer the same brief and come from different systems;
//   - system pairs with fewer votes are favoured, so comparisons stay connected;
//   - a listener never gets the same pair of outputs twice;
//   - an unanswered battle is returned again on reload. The listener can put it
//     back ("New battle", changed preferences: the pair may come again later)
//     or skip it (Skip: that pair is never dealt to them again). Both are
//     recorded in the admin log and neither counts. A battle left unanswered
//     past pendingBattleTTL is abandoned and, like a put-back, may come again;
//   - without a chosen experiment, the task is random: a random active
//     experiment that still has pairs this listener has not heard.
// The heavier statistics (uncertainty-driven pairing) will come from the workers.

const pendingBattleTTL = time.Hour

type protocolConfig struct {
	Question string   `json:"question"`
	Choices  []string `json:"choices"`
	Reasons  []string `json:"reasons"`
	// A second, required question rated as its own dimension (adherence).
	Secondary *struct {
		ID       string   `json:"id"`
		Question string   `json:"question"`
		Choices  []string `json:"choices"`
	} `json:"secondary,omitempty"`
	Rules struct {
		RequireListenSeconds float64 `json:"require_listen_seconds"`
	} `json:"rules"`
}

type battleSide struct {
	URL       string  `json:"url"`
	DurationS float64 `json:"durationS"`
	// Waveform: loudness per slice of the track, 0–100, computed at import.
	Peaks []int `json:"peaks,omitempty"`
}

type battleResp struct {
	ID         string         `json:"id"`
	Experiment string         `json:"experiment"`
	Task       string         `json:"task"`       // task title, e.g. Lyrics-to-song
	FamilySlug string         `json:"familySlug"` // for the leaderboard link
	Brief      map[string]any `json:"brief"`
	A          battleSide     `json:"a"`
	B          battleSide     `json:"b"`
	Protocol   protocolConfig `json:"protocol"`
}

func (s *Server) loadProtocol(r *http.Request, experiment string) (protocolConfig, string, error) {
	var raw []byte
	var status string
	err := s.db.QueryRow(r.Context(), `SELECT p.config, e.status FROM experiments e JOIN tasks t ON t.id = e.task_id
		JOIN protocols p ON p.id = t.protocol WHERE e.id = $1`, experiment).Scan(&raw, &status)
	var pc protocolConfig
	if err == nil {
		err = json.Unmarshal(raw, &pc)
	}
	return pc, status, err
}

func (s *Server) battleByID(r *http.Request, id string, pc protocolConfig) (*battleResp, error) {
	b := &battleResp{ID: id, Protocol: pc}
	var title, prompt string
	var meta, peaksA, peaksB, supplied []byte
	err := s.db.QueryRow(r.Context(), `SELECT b.experiment_id, t.title, f.slug, br.title, br.prompt, br.meta,
		coalesce(t.config->'inputs'->'supplied', '["prompt"]'),
		oa.audio_key, oa.duration_s, coalesce(oa.meta->'peaks', 'null'),
		ob.audio_key, ob.duration_s, coalesce(ob.meta->'peaks', 'null')
		FROM battles b JOIN briefs br ON br.id = b.brief_id
		JOIN experiments e ON e.id = b.experiment_id JOIN tasks t ON t.id = e.task_id
		JOIN families f ON f.code = t.family_code
		JOIN outputs oa ON oa.id = b.output_a JOIN outputs ob ON ob.id = b.output_b
		WHERE b.id = $1`, id).Scan(&b.Experiment, &b.Task, &b.FamilySlug, &title, &prompt, &meta, &supplied,
		&b.A.URL, &b.A.DurationS, &peaksA, &b.B.URL, &b.B.DurationS, &peaksB)
	if err != nil {
		return nil, err
	}
	_ = json.Unmarshal(peaksA, &b.A.Peaks)
	_ = json.Unmarshal(peaksB, &b.B.Peaks)
	b.A.URL, b.B.URL = mediaURL(b.A.URL), mediaURL(b.B.URL)
	// Voters see the request exactly as the systems got it: the fields the task
	// supplies (task.inputs.supplied), nothing more.
	var fields []string
	_ = json.Unmarshal(supplied, &fields)
	var m map[string]any
	_ = json.Unmarshal(meta, &m)
	b.Brief = map[string]any{}
	for _, k := range fields {
		switch k {
		case "prompt":
			b.Brief["prompt"] = prompt
		case "title":
			b.Brief["title"] = title
		default:
			if v, ok := m[k]; ok {
				b.Brief[k] = v
			}
		}
	}
	return b, nil
}

type candidate struct {
	id, system, brief string
}

func (s *Server) nextBattle(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	u := userFrom(r)
	var body struct {
		Experiment string `json:"experiment"` // optional: empty picks a random active experiment
		Weights    string `json:"weights"`    // optional: "open" deals only pairs of open-weight systems
	}
	_ = readJSON(r, &body)
	if body.Weights != "" && body.Weights != "open" {
		writeErr(w, http.StatusBadRequest, "bad_weights", `weights is "open" or empty.`)
		return
	}
	openOnly := body.Weights == "open"

	// Which experiments may deal: the chosen one, or every active one.
	var exps []string
	if body.Experiment != "" {
		_, status, err := s.loadProtocol(r, body.Experiment)
		if isNotFound(err) {
			writeErr(w, http.StatusNotFound, "not_found", "No such experiment.")
			return
		} else if err != nil {
			s.internal(w, err)
			return
		}
		if status != "active" {
			writeErr(w, http.StatusConflict, "not_active", "This experiment is not collecting votes.")
			return
		}
		exps = []string{body.Experiment}
	} else {
		rows, err := s.db.Query(ctx, `SELECT id FROM experiments WHERE status = 'active'`)
		if err != nil {
			s.internal(w, err)
			return
		}
		for rows.Next() {
			var id string
			if err := rows.Scan(&id); err != nil {
				rows.Close()
				s.internal(w, err)
				return
			}
			exps = append(exps, id)
		}
		rows.Close()
		if len(exps) == 0 {
			writeErr(w, http.StatusNotFound, "none_active", "No experiment is collecting votes right now.")
			return
		}
	}

	// 1. Return an unanswered, unskipped battle, if any (with only open-weight
	// systems in it when the listener asked for those).
	var pending string
	err := s.db.QueryRow(ctx, `SELECT b.id::text FROM battles b
		JOIN outputs oa ON oa.id = b.output_a JOIN systems sa ON sa.id = oa.system_id
		JOIN outputs ob ON ob.id = b.output_b JOIN systems sb ON sb.id = ob.system_id
		WHERE b.user_id = $1 AND b.experiment_id = ANY($2)
		AND b.voted_at IS NULL AND b.skipped_at IS NULL AND b.put_back_at IS NULL AND b.created_at > $3
		AND (NOT $4 OR (sa.weights = 'open' AND sb.weights = 'open'))
		ORDER BY b.created_at DESC LIMIT 1`,
		u.ID, exps, time.Now().Add(-pendingBattleTTL), openOnly).Scan(&pending)
	if err == nil {
		s.sendBattle(w, r, pending, http.StatusOK)
		return
	} else if !isNotFound(err) {
		s.internal(w, err)
		return
	}

	// 2. A random experiment first; if this listener has heard all of it, the next.
	rand.Shuffle(len(exps), func(i, j int) { exps[i], exps[j] = exps[j], exps[i] })
	for _, exp := range exps {
		id, err := s.deal(r, u.ID, exp, openOnly)
		if err != nil {
			s.internal(w, err)
			return
		}
		if id != "" {
			s.sendBattle(w, r, id, http.StatusCreated)
			return
		}
	}
	if openOnly {
		writeErr(w, http.StatusNotFound, "exhausted", "You have heard every open-weight pair there is for now. Thank you! Change your battle preferences for more.")
		return
	}
	writeErr(w, http.StatusNotFound, "exhausted", "You have heard every pair there is for now. Thank you!")
}

func (s *Server) sendBattle(w http.ResponseWriter, r *http.Request, id string, status int) {
	var exp string
	if err := s.db.QueryRow(r.Context(), `SELECT experiment_id FROM battles WHERE id = $1`, id).Scan(&exp); err != nil {
		s.internal(w, err)
		return
	}
	pc, _, err := s.loadProtocol(r, exp)
	if err != nil {
		s.internal(w, err)
		return
	}
	resp, err := s.battleByID(r, id, pc)
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, status, resp)
}

// deal creates a new battle for the listener in one experiment and returns its
// id, or "" when there is no pair left that this listener has not been dealt.
// openOnly limits it to pairs of open-weight systems.
func (s *Server) deal(r *http.Request, userID, experiment string, openOnly bool) (string, error) {
	ctx := r.Context()
	// Candidate outputs, grouped by brief. Only systems the experiment lists:
	// outputs of a system that was taken out (kept for the record) are never offered.
	rows, err := s.db.Query(ctx, `SELECT o.id::text, o.system_id, o.brief_id FROM outputs o
		JOIN experiments e ON e.id = o.experiment_id
		JOIN systems s ON s.id = o.system_id
		WHERE o.experiment_id = $1 AND o.system_id = ANY(e.systems) AND (NOT $2 OR s.weights = 'open')`, experiment, openOnly)
	if err != nil {
		return "", err
	}
	byBrief := map[string][]candidate{}
	for rows.Next() {
		var c candidate
		if err := rows.Scan(&c.id, &c.system, &c.brief); err != nil {
			rows.Close()
			return "", err
		}
		byBrief[c.brief] = append(byBrief[c.brief], c)
	}
	rows.Close()

	// Votes per system pair, and output pairs this listener was already dealt
	// (voted, skipped, or open right now: none is dealt to them again; put-back
	// and abandoned ones may be).
	pairVotes := map[[2]string]int{}
	rows, err = s.db.Query(ctx, `SELECT oa.system_id, ob.system_id, count(*) FROM battles b
		JOIN outputs oa ON oa.id = b.output_a JOIN outputs ob ON ob.id = b.output_b
		WHERE b.experiment_id = $1 AND b.voted_at IS NOT NULL GROUP BY 1, 2`, experiment)
	if err != nil {
		return "", err
	}
	for rows.Next() {
		var a, b string
		var n int
		if err := rows.Scan(&a, &b, &n); err != nil {
			rows.Close()
			return "", err
		}
		pairVotes[sysPair(a, b)] += n
	}
	rows.Close()
	seen := map[[2]string]bool{}
	rows, err = s.db.Query(ctx, `SELECT output_a::text, output_b::text FROM battles WHERE user_id = $1 AND experiment_id = $2
		AND (voted_at IS NOT NULL OR skipped_at IS NOT NULL OR (put_back_at IS NULL AND created_at > $3))`,
		userID, experiment, time.Now().Add(-pendingBattleTTL))
	if err != nil {
		return "", err
	}
	for rows.Next() {
		var a, b string
		if err := rows.Scan(&a, &b); err != nil {
			rows.Close()
			return "", err
		}
		seen[sysPair(a, b)] = true
	}
	rows.Close()

	// Weighted sampling over all eligible output pairs: pairs of systems with
	// fewer votes are favoured, so comparisons stay connected.
	type option struct {
		a, b   candidate
		weight float64
	}
	var opts []option
	var total float64
	for _, cs := range byBrief {
		for i := range cs {
			for j := i + 1; j < len(cs); j++ {
				if cs[i].system == cs[j].system || seen[sysPair(cs[i].id, cs[j].id)] {
					continue
				}
				wgt := 1 / float64(1+pairVotes[sysPair(cs[i].system, cs[j].system)])
				opts = append(opts, option{cs[i], cs[j], wgt})
				total += wgt
			}
		}
	}
	if len(opts) == 0 {
		return "", nil
	}
	pick := rand.Float64() * total
	chosen := opts[len(opts)-1]
	for _, o := range opts {
		if pick -= o.weight; pick <= 0 {
			chosen = o
			break
		}
	}
	a, b := chosen.a, chosen.b
	if rand.IntN(2) == 0 { // randomise presentation order
		a, b = b, a
	}
	var id string
	err = s.db.QueryRow(ctx, `INSERT INTO battles (experiment_id, user_id, brief_id, output_a, output_b)
		VALUES ($1, $2, $3, $4, $5) RETURNING id::text`, experiment, userID, a.brief, a.id, b.id).Scan(&id)
	return id, err
}

// skipBattle records that the listener skipped this battle on purpose (Skip):
// it never counts, and its pair of outputs is never dealt to them again.
func (s *Server) skipBattle(w http.ResponseWriter, r *http.Request) {
	s.leaveBattle(w, r, "skipped_at")
}

// putBackBattle sets an unanswered battle aside ("New battle", changed
// preferences). It never counts, and its pair may be dealt to the listener again.
func (s *Server) putBackBattle(w http.ResponseWriter, r *http.Request) {
	s.leaveBattle(w, r, "put_back_at")
}

func (s *Server) leaveBattle(w http.ResponseWriter, r *http.Request, column string) {
	tag, err := s.db.Exec(r.Context(), `UPDATE battles SET `+column+` = now()
		WHERE id = $1 AND user_id = $2 AND voted_at IS NULL AND skipped_at IS NULL AND put_back_at IS NULL`, r.PathValue("id"), userFrom(r).ID)
	if err != nil {
		s.internal(w, err)
		return
	}
	if tag.RowsAffected() == 0 {
		writeErr(w, http.StatusConflict, "not_open", "This battle is already voted on, skipped or put back.")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func sysPair(a, b string) [2]string {
	if a > b {
		a, b = b, a
	}
	return [2]string{a, b}
}

func (s *Server) vote(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	u := userFrom(r)
	var body struct {
		Choice string `json:"choice"`
		// Answer to the protocol's secondary question (which follows the request more closely).
		Adherence string   `json:"adherence"`
		Reasons   []string `json:"reasons"`
		ListenA   float64  `json:"listenA"`
		ListenB   float64  `json:"listenB"`
	}
	if err := readJSON(r, &body); err != nil {
		writeErr(w, http.StatusBadRequest, "bad_request", "Invalid vote.")
		return
	}
	var experiment string
	var votedAt *time.Time
	err := s.db.QueryRow(ctx, `SELECT experiment_id, voted_at FROM battles WHERE id = $1 AND user_id = $2`,
		r.PathValue("id"), u.ID).Scan(&experiment, &votedAt)
	if isNotFound(err) {
		writeErr(w, http.StatusNotFound, "not_found", "No such battle.")
		return
	} else if err != nil {
		s.internal(w, err)
		return
	}
	if votedAt != nil {
		writeErr(w, http.StatusConflict, "already_voted", "You already voted in this battle.")
		return
	}
	pc, status, err := s.loadProtocol(r, experiment)
	if err != nil {
		s.internal(w, err)
		return
	}
	if status != "active" {
		writeErr(w, http.StatusConflict, "not_active", "This experiment is no longer collecting votes.")
		return
	}
	if !slices.Contains(pc.Choices, body.Choice) {
		writeErr(w, http.StatusBadRequest, "bad_choice", "Invalid choice.")
		return
	}
	var adherence *string
	if pc.Secondary != nil {
		if !slices.Contains(pc.Secondary.Choices, body.Adherence) {
			writeErr(w, http.StatusBadRequest, "bad_adherence", "Say which song follows the request more closely.")
			return
		}
		adherence = &body.Adherence
	}
	reasons := []string{}
	for _, x := range body.Reasons {
		if slices.Contains(pc.Reasons, x) && !slices.Contains(reasons, x) {
			reasons = append(reasons, x)
		}
	}
	if min := pc.Rules.RequireListenSeconds; body.ListenA < min || body.ListenB < min {
		writeErr(w, http.StatusBadRequest, "listen_more", "Please listen to both tracks before voting.")
		return
	}
	tag, err := s.db.Exec(ctx, `UPDATE battles SET choice = $1, reasons = $2, listen_a_s = $3, listen_b_s = $4, adherence = $7, voted_at = now()
		WHERE id = $5 AND user_id = $6 AND voted_at IS NULL AND skipped_at IS NULL AND put_back_at IS NULL`, body.Choice, reasons, body.ListenA, body.ListenB, r.PathValue("id"), u.ID, adherence)
	if err != nil {
		s.internal(w, err)
		return
	}
	if tag.RowsAffected() == 0 {
		writeErr(w, http.StatusConflict, "already_voted", "You already voted in this battle.")
		return
	}
	// Ask the workers to refresh ratings (one queued job per experiment is enough).
	_, _ = s.db.Exec(ctx, `INSERT INTO jobs (kind, payload, run_after)
		SELECT 'ratings', jsonb_build_object('experiment', $1::text), now() + interval '30 seconds'
		WHERE NOT EXISTS (SELECT 1 FROM jobs WHERE kind = 'ratings' AND status = 'queued' AND payload->>'experiment' = $1::text)`, experiment)

	// Reveal which systems were heard.
	var sa, sb, na, nb, wa, wb string
	// Named as on leaderboards: the model, then the variant label in brackets ("YuE2-3B (Q8_0)").
	err = s.db.QueryRow(ctx, `SELECT sa.id, coalesce(ma.name || coalesce(' (' || sa.variant || ')', ''), sa.name), sa.weights,
			sb.id, coalesce(mb.name || coalesce(' (' || sb.variant || ')', ''), sb.name), sb.weights FROM battles b
		JOIN outputs oa ON oa.id = b.output_a JOIN systems sa ON sa.id = oa.system_id LEFT JOIN models ma ON ma.id = sa.model_id
		JOIN outputs ob ON ob.id = b.output_b JOIN systems sb ON sb.id = ob.system_id LEFT JOIN models mb ON mb.id = sb.model_id
		WHERE b.id = $1`, r.PathValue("id")).Scan(&sa, &na, &wa, &sb, &nb, &wb)
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"a": map[string]string{"id": sa, "name": na, "weights": wa},
		"b": map[string]string{"id": sb, "name": nb, "weights": wb},
	})
}
