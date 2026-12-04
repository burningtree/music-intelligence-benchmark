package server

import (
	"context"
	"encoding/json"
	"net/http"
	"time"
)

// board is the latest family leaderboard: one ranking pooled over the votes of
// every experiment in the family (computed by the workers).
type board struct {
	ComputedAt  time.Time         `json:"computedAt"`
	Method      string            `json:"method"`
	VotesRated  int               `json:"votesRated"`
	Experiments []string          `json:"experiments"`
	Rows        json.RawMessage   `json:"rows"`
	Systems     map[string]system `json:"systems"`
}

// latestFamilyBoard returns nil when the family has no board of that kind yet.
func (s *Server) latestFamilyBoard(ctx context.Context, code string) (*board, error) {
	b := &board{}
	err := s.db.QueryRow(ctx, `SELECT computed_at, method, votes, experiments, rows FROM leaderboards
		WHERE family_code = $1 ORDER BY computed_at DESC LIMIT 1`, code).
		Scan(&b.ComputedAt, &b.Method, &b.VotesRated, &b.Experiments, &b.Rows)
	if isNotFound(err) {
		return nil, nil
	} else if err != nil {
		return nil, err
	}
	var ids []string
	if err := s.db.QueryRow(ctx, `SELECT coalesce(array_agg(DISTINCT elem->>'system'), '{}')
		FROM jsonb_array_elements($1::jsonb) elem`, b.Rows).Scan(&ids); err != nil {
		return nil, err
	}
	b.Systems, err = s.systemsByID(ctx, ids)
	return b, err
}

func (s *Server) systemsByID(ctx context.Context, ids []string) (map[string]system, error) {
	rows, err := s.db.Query(ctx, systemSelect+` WHERE s.id = ANY($1)`, ids)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]system{}
	for rows.Next() {
		x, err := scanSystem(rows)
		if err != nil {
			return nil, err
		}
		out[x.ID] = x
	}
	return out, rows.Err()
}

// listLeaderboards returns every family with its latest board.
func (s *Server) listLeaderboards(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	rows, err := s.db.Query(ctx, `SELECT `+familyCols+` FROM families ORDER BY sort`)
	if err != nil {
		s.internal(w, err)
		return
	}
	fams := []family{}
	for rows.Next() {
		f, err := scanFamily(rows)
		if err != nil {
			rows.Close()
			s.internal(w, err)
			return
		}
		fams = append(fams, f)
	}
	rows.Close()
	type item struct {
		Family family `json:"family"`
		Board  *board `json:"board"`
	}
	out := make([]item, 0, len(fams))
	for _, f := range fams {
		it := item{Family: f}
		if it.Board, err = s.latestFamilyBoard(ctx, f.Code); err != nil {
			s.internal(w, err)
			return
		}
		out = append(out, it)
	}
	writeJSON(w, http.StatusOK, out)
}

// getFamilyLeaderboard returns one family's board
// together with the experiments it pools, each with its own latest ranking.
func (s *Server) getFamilyLeaderboard(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	f, err := scanFamily(s.db.QueryRow(ctx, `SELECT `+familyCols+` FROM families WHERE slug = $1 OR lower(code) = lower($1)`, r.PathValue("slug")))
	if isNotFound(err) {
		writeErr(w, http.StatusNotFound, "not_found", "No such benchmark.")
		return
	} else if err != nil {
		s.internal(w, err)
		return
	}
	b, err := s.latestFamilyBoard(ctx, f.Code)
	if err != nil {
		s.internal(w, err)
		return
	}
	rows, err := s.db.Query(ctx, experimentSelect+` WHERE t.family_code = $1 AND e.status <> 'draft'
		ORDER BY e.status, e.id DESC`, f.Code)
	if err != nil {
		s.internal(w, err)
		return
	}
	type expBoard struct {
		Experiment experimentSummary `json:"experiment"`
		Rows       json.RawMessage   `json:"rows"`
	}
	exps := []expBoard{}
	for rows.Next() {
		e, err := scanExperiment(rows)
		if err != nil {
			rows.Close()
			s.internal(w, err)
			return
		}
		exps = append(exps, expBoard{Experiment: e, Rows: json.RawMessage("[]")})
	}
	rows.Close()
	for i := range exps {
		err := s.db.QueryRow(ctx, `SELECT rows FROM leaderboards WHERE experiment_id = $1
			ORDER BY computed_at DESC LIMIT 1`, exps[i].Experiment.ID).Scan(&exps[i].Rows)
		if err != nil && !isNotFound(err) {
			s.internal(w, err)
			return
		}
	}
	// Systems entered since the board was computed are listed without a rating,
	// and still need their names.
	if b != nil {
		var extra []string
		for _, e := range exps {
			for _, id := range e.Experiment.Systems {
				if _, ok := b.Systems[id]; !ok {
					extra = append(extra, id)
				}
			}
		}
		if len(extra) > 0 {
			more, err := s.systemsByID(ctx, extra)
			if err != nil {
				s.internal(w, err)
				return
			}
			for id, x := range more {
				b.Systems[id] = x
			}
		}
	}
	writeJSON(w, http.StatusOK, map[string]any{"family": f, "board": b, "experiments": exps})
}
