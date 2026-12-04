package server

import (
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

// adminTake is one take in full, for editors: the imported audio with its
// waveform and loudness, everything stored about it, and mib's generation record.
// A take generated but not imported yet comes from the local manifest and record
// only, without audio. Editors may listen here even while the experiment is open.
func (s *Server) adminTake(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	q := r.URL.Query()
	experiment, brief, sys := q.Get("experiment"), q.Get("brief"), strings.Replace(q.Get("system"), "__", "/", 1)
	take, err := strconv.Atoi(q.Get("take"))
	if experiment == "" || brief == "" || sys == "" || err != nil {
		writeErr(w, http.StatusBadRequest, "bad_request", "experiment, brief, system and take are required.")
		return
	}
	type output struct {
		AudioURL     string          `json:"audioUrl"`
		DurationS    float64         `json:"durationS"`
		LUFS         *float64        `json:"lufs"`
		SourceSHA256 string          `json:"sourceSha256"`
		AudioKey     string          `json:"audioKey"`
		ImportedAt   time.Time       `json:"importedAt"`
		Meta         json.RawMessage `json:"meta"`
		// Votes on this take, and how many marked it unlistenable.
		Votes        int `json:"votes"`
		Unlistenable int `json:"unlistenable"`
	}
	out := map[string]any{"experiment": nil, "brief": nil, "status": "missing"}

	var exp struct {
		ID     string `json:"id"`
		Task   string `json:"task"`
		Status string `json:"status"`
	}
	if err := s.db.QueryRow(ctx, `SELECT e.id, t.title, e.status FROM experiments e JOIN tasks t ON t.id = e.task_id WHERE e.id = $1`, experiment).Scan(&exp.ID, &exp.Task, &exp.Status); err != nil {
		if isNotFound(err) {
			writeErr(w, http.StatusNotFound, "not_found", "No such experiment.")
			return
		}
		s.internal(w, err)
		return
	}
	out["experiment"] = exp
	var b struct {
		ID     string          `json:"id"`
		Title  string          `json:"title"`
		Prompt string          `json:"prompt"`
		Meta   json.RawMessage `json:"meta"`
	}
	if err := s.db.QueryRow(ctx, `SELECT id, title, prompt, meta FROM briefs WHERE id = $1`, brief).Scan(&b.ID, &b.Title, &b.Prompt, &b.Meta); err != nil {
		if isNotFound(err) {
			writeErr(w, http.StatusNotFound, "not_found", "No such brief.")
			return
		}
		s.internal(w, err)
		return
	}
	out["brief"] = b

	var o output
	err = s.db.QueryRow(ctx, `SELECT o.audio_key, o.duration_s, o.lufs, o.source_sha256, o.created_at, o.meta, `+outputVotes+` FROM outputs o
		WHERE o.experiment_id = $1 AND o.system_id = $2 AND o.brief_id = $3 AND o.take = $4`, experiment, sys, brief, take).
		Scan(&o.AudioKey, &o.DurationS, &o.LUFS, &o.SourceSHA256, &o.ImportedAt, &o.Meta, &o.Votes, &o.Unlistenable)
	switch {
	case err == nil:
		o.AudioURL = mediaURL(o.AudioKey)
		out["status"] = "imported"
		out["output"] = o
		// The votes this take took part in that came with a comment.
		type comment struct {
			User     string    `json:"user"`
			UserKind string    `json:"userKind"`
			Outcome  string    `json:"outcome"` // won, lost, tie, both_bad or unlistenable, for this take
			Comment  string    `json:"comment"`
			VotedAt  time.Time `json:"votedAt"`
		}
		comments := []comment{}
		crows, err := s.db.Query(ctx, `SELECT u.username, u.kind,
				CASE WHEN (bt.output_a = o.id AND bt.unlistenable IN ('a', 'both')) OR (bt.output_b = o.id AND bt.unlistenable IN ('b', 'both')) THEN 'unlistenable'
				     WHEN bt.choice IN ('tie', 'both_bad') THEN bt.choice
				     WHEN (bt.choice = 'a') = (bt.output_a = o.id) THEN 'won' ELSE 'lost' END,
				bt.comment, bt.voted_at
			FROM outputs o JOIN battles bt ON (bt.output_a = o.id OR bt.output_b = o.id) JOIN users u ON u.id = bt.user_id
			WHERE o.experiment_id = $1 AND o.system_id = $2 AND o.brief_id = $3 AND o.take = $4
			  AND bt.voted_at IS NOT NULL AND bt.comment IS NOT NULL ORDER BY bt.voted_at DESC`, experiment, sys, brief, take)
		if err != nil {
			s.internal(w, err)
			return
		}
		for crows.Next() {
			var c comment
			if err := crows.Scan(&c.User, &c.UserKind, &c.Outcome, &c.Comment, &c.VotedAt); err != nil {
				crows.Close()
				s.internal(w, err)
				return
			}
			comments = append(comments, c)
		}
		crows.Close()
		out["comments"] = comments
	case !isNotFound(err):
		s.internal(w, err)
		return
	}
	var note string
	if err := s.db.QueryRow(ctx, `SELECT note FROM output_failures WHERE experiment_id = $1 AND system_id = $2 AND brief_id = $3 AND take = $4`,
		experiment, sys, brief, take).Scan(&note); err == nil {
		out["status"] = "failed"
		out["failure"] = note
	}
	if out["status"] == "missing" {
		for _, t := range s.manifestTakes(experiment, brief) {
			if t.System == sys && t.Take == take {
				out["status"] = t.Status
				if t.Note != "" {
					out["failure"] = t.Note
				}
			}
		}
	}
	// The record on disk, for takes not imported yet (an imported take has it in meta.generation).
	if out["status"] != "imported" && s.cfg.GenerationDir != "" {
		p := filepath.Join(s.cfg.GenerationDir, experiment, strings.Replace(sys, "/", "__", 1), brief+"-t"+strconv.Itoa(take)+".json")
		if raw, err := os.ReadFile(p); err == nil && json.Valid(raw) {
			out["record"] = json.RawMessage(raw)
		}
	}
	systems, err := s.systemsByID(ctx, []string{sys})
	if err != nil {
		s.internal(w, err)
		return
	}
	if sy, ok := systems[sys]; ok {
		out["system"] = sy
	}
	out["systemId"] = sys
	out["take"] = take
	writeJSON(w, http.StatusOK, out)
}
