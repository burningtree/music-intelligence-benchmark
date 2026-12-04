package server

import (
	"context"
	"encoding/json"
	"net/http"
	"slices"
	"time"
)

// Brief explorer: every brief with its releases and, for each experiment that
// uses it, how many outputs are imported, failed or still missing.

type briefRelease struct {
	Version string     `json:"version"`
	Frozen  *time.Time `json:"frozen"`
	Count   int        `json:"count"`
	briefs  []string
}

type briefPool struct {
	ID          string          `json:"id"`
	Title       string          `json:"title"`
	Description string          `json:"description"`
	Source      json.RawMessage `json:"source"`
	Count       int             `json:"count"`
	Releases    []briefRelease  `json:"releases"`
}

// experimentBriefs is an experiment together with the brief set it generates for.
type experimentBriefs struct {
	ID              string         `json:"id"`
	Task            string         `json:"task"`
	TaskID          string         `json:"taskId"`
	Status          string         `json:"status"`
	Systems         []string       `json:"systems"`
	OutputsPerBrief int            `json:"outputsPerBrief"`
	Pool            string         `json:"pool"`
	Release         string         `json:"release"`
	Released        bool           `json:"released"` // false: the release does not exist yet; all pool briefs are planned
	Expected        int            `json:"expected"` // outputs per brief, summed over systems
	TakesBySystem   map[string]int `json:"takesBySystem"`
	briefs          map[string]bool
}

// takes per brief for one system.
func (e experimentBriefs) takes(system string) int {
	if n, ok := e.TakesBySystem[system]; ok {
		return n
	}
	return e.OutputsPerBrief
}

type coverage struct {
	Expected int `json:"expected"`
	Imported int `json:"imported"`
	Failed   int `json:"failed"`
	// Systems with at least one imported take, and systems the experiment plans.
	Systems int `json:"systems"`
	Planned int `json:"planned"`
}

func (s *Server) loadPools(ctx context.Context) ([]briefPool, error) {
	rows, err := s.db.Query(ctx, `SELECT p.id, p.title, p.description, p.source,
		(SELECT count(*) FROM briefs b WHERE b.pool = p.id) FROM brief_pools p ORDER BY p.id`)
	if err != nil {
		return nil, err
	}
	pools := []briefPool{}
	for rows.Next() {
		var p briefPool
		if err := rows.Scan(&p.ID, &p.Title, &p.Description, &p.Source, &p.Count); err != nil {
			rows.Close()
			return nil, err
		}
		p.Releases = []briefRelease{}
		pools = append(pools, p)
	}
	rows.Close()
	rrows, err := s.db.Query(ctx, `SELECT pool, version, frozen, briefs FROM brief_releases
		ORDER BY pool, length(version), version`)
	if err != nil {
		return nil, err
	}
	defer rrows.Close()
	for rrows.Next() {
		var pool string
		var r briefRelease
		if err := rrows.Scan(&pool, &r.Version, &r.Frozen, &r.briefs); err != nil {
			return nil, err
		}
		r.Count = len(r.briefs)
		for i := range pools {
			if pools[i].ID == pool {
				pools[i].Releases = append(pools[i].Releases, r)
			}
		}
	}
	return pools, rrows.Err()
}

func (s *Server) loadExperimentBriefs(ctx context.Context, pools []briefPool) ([]experimentBriefs, error) {
	rows, err := s.db.Query(ctx, `SELECT e.id, t.title, t.id, e.status, e.systems,
		coalesce((e.config->>'outputs_per_brief')::int, 1), coalesce(e.config->'takes_by_system', '{}'),
		split_part(coalesce(t.config->'inputs'->>'brief', ''), '@', 1),
		split_part(coalesce(t.config->'inputs'->>'brief', ''), '@', 2)
		FROM experiments e JOIN tasks t ON t.id = e.task_id ORDER BY e.id DESC`)
	if err != nil {
		return nil, err
	}
	exps := []experimentBriefs{}
	for rows.Next() {
		var e experimentBriefs
		if err := rows.Scan(&e.ID, &e.Task, &e.TaskID, &e.Status, &e.Systems, &e.OutputsPerBrief, &e.TakesBySystem, &e.Pool, &e.Release); err != nil {
			rows.Close()
			return nil, err
		}
		for _, sys := range e.Systems {
			e.Expected += e.takes(sys)
		}
		e.briefs = map[string]bool{}
		for _, p := range pools {
			if p.ID != e.Pool {
				continue
			}
			for _, r := range p.Releases {
				if r.Version == e.Release {
					e.Released = true
					for _, id := range r.briefs {
						e.briefs[id] = true
					}
				}
			}
		}
		exps = append(exps, e)
	}
	rows.Close()
	// Unreleased: every brief currently in the pool is planned.
	for i := range exps {
		if exps[i].Released || exps[i].Pool == "" {
			continue
		}
		ids, err := s.briefIDs(ctx, exps[i].Pool)
		if err != nil {
			return nil, err
		}
		for _, id := range ids {
			exps[i].briefs[id] = true
		}
	}
	return exps, nil
}

func (s *Server) briefIDs(ctx context.Context, pool string) ([]string, error) {
	rows, err := s.db.Query(ctx, `SELECT id FROM briefs WHERE pool = $1`, pool)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	ids := []string{}
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		ids = append(ids, id)
	}
	return ids, rows.Err()
}

type briefSummary struct {
	ID       string              `json:"id"`
	Pool     string              `json:"pool"`
	Title    string              `json:"title"`
	Prompt   string              `json:"prompt"`
	Language string              `json:"language"`
	Genres   []string            `json:"genres"`
	Vocals   string              `json:"vocals"`
	Lyrics   bool                `json:"lyrics"`
	Releases []string            `json:"releases"`
	Coverage map[string]coverage `json:"coverage"`
}

// briefTask is a task as the brief explorer starts from it: what it asks for,
// which brief release it uses and what the systems receive from each brief.
type briefTask struct {
	ID         string   `json:"id"`
	Title      string   `json:"title"`
	Family     string   `json:"family"`
	FamilyName string   `json:"familyName"`
	FamilySlug string   `json:"familySlug"`
	Pool       string   `json:"pool"`
	Release    string   `json:"release"`
	Supplied   []string `json:"supplied"`
}

func (s *Server) loadBriefTasks(ctx context.Context) ([]briefTask, error) {
	rows, err := s.db.Query(ctx, `SELECT t.id, t.title, f.code, f.title, f.slug,
		split_part(coalesce(t.config->'inputs'->>'brief', ''), '@', 1),
		split_part(coalesce(t.config->'inputs'->>'brief', ''), '@', 2),
		coalesce(ARRAY(SELECT jsonb_array_elements_text(t.config->'inputs'->'supplied')), '{prompt}')
		FROM tasks t JOIN families f ON f.code = t.family_code
		WHERE t.config->'inputs' ? 'brief'
		ORDER BY f.sort, coalesce(array_position(f.tracks, t.title), 999), t.title`) // spec track order
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	tasks := []briefTask{}
	for rows.Next() {
		var t briefTask
		if err := rows.Scan(&t.ID, &t.Title, &t.Family, &t.FamilyName, &t.FamilySlug, &t.Pool, &t.Release, &t.Supplied); err != nil {
			return nil, err
		}
		tasks = append(tasks, t)
	}
	return tasks, rows.Err()
}

func (s *Server) listBriefs(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	pools, err := s.loadPools(ctx)
	if err != nil {
		s.internal(w, err)
		return
	}
	exps, err := s.loadExperimentBriefs(ctx, pools)
	if err != nil {
		s.internal(w, err)
		return
	}
	// Imported and failed counts per (experiment, brief).
	counts := map[[2]string]*coverage{}
	crows, err := s.db.Query(ctx, `SELECT o.experiment_id, o.brief_id, count(*), 0, count(DISTINCT o.system_id) FROM outputs o JOIN experiments e ON e.id = o.experiment_id
			WHERE o.system_id = ANY(e.systems) GROUP BY 1, 2
		UNION ALL SELECT f.experiment_id, f.brief_id, 0, count(*), 0 FROM output_failures f JOIN experiments e ON e.id = f.experiment_id
			WHERE f.system_id = ANY(e.systems) GROUP BY 1, 2`)
	if err != nil {
		s.internal(w, err)
		return
	}
	for crows.Next() {
		var e, b string
		var imp, fail, systems int
		if err := crows.Scan(&e, &b, &imp, &fail, &systems); err != nil {
			crows.Close()
			s.internal(w, err)
			return
		}
		c := counts[[2]string{e, b}]
		if c == nil {
			c = &coverage{}
			counts[[2]string{e, b}] = c
		}
		c.Imported += imp
		c.Failed += fail
		c.Systems += systems
	}
	crows.Close()

	rows, err := s.db.Query(ctx, `SELECT id, pool, title, prompt, coalesce(meta->>'language', ''),
		coalesce(ARRAY(SELECT jsonb_array_elements_text(meta->'genres')), '{}'),
		coalesce(meta->>'vocals', ''), meta ? 'lyrics' FROM briefs ORDER BY pool, id`)
	if err != nil {
		s.internal(w, err)
		return
	}
	defer rows.Close()
	briefs := []briefSummary{}
	for rows.Next() {
		var b briefSummary
		if err := rows.Scan(&b.ID, &b.Pool, &b.Title, &b.Prompt, &b.Language, &b.Genres, &b.Vocals, &b.Lyrics); err != nil {
			s.internal(w, err)
			return
		}
		b.Releases = []string{}
		for _, p := range pools {
			if p.ID == b.Pool {
				for _, rel := range p.Releases {
					if slices.Contains(rel.briefs, b.ID) {
						b.Releases = append(b.Releases, rel.Version)
					}
				}
			}
		}
		b.Coverage = map[string]coverage{}
		for _, e := range exps {
			if !e.briefs[b.ID] {
				continue
			}
			c := coverage{Expected: e.Expected, Planned: len(e.Systems)}
			if got := counts[[2]string{e.ID, b.ID}]; got != nil {
				c.Imported, c.Failed, c.Systems = got.Imported, got.Failed, got.Systems
			}
			b.Coverage[e.ID] = c
		}
		briefs = append(briefs, b)
	}
	tasks, err := s.loadBriefTasks(ctx)
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"tasks": tasks, "pools": pools, "experiments": exps, "briefs": briefs})
}

type take struct {
	System   string  `json:"system"`
	Take     int     `json:"take"`
	Status   string  `json:"status"` // imported | generated (made, not imported yet) | failed
	Duration float64 `json:"duration,omitempty"`
	Note     string  `json:"note,omitempty"`
	AudioURL string  `json:"audioUrl,omitempty"`
	Model    string  `json:"modelVersion,omitempty"`
	// Votes on this take, and how many of them marked it unlistenable.
	Votes        int `json:"votes,omitempty"`
	Unlistenable int `json:"unlistenable,omitempty"`
}

// outputVotes counts the votes an output took part in and the ones that marked it unlistenable.
const outputVotes = `(SELECT count(*) FROM battles bt WHERE bt.voted_at IS NOT NULL AND (bt.output_a = o.id OR bt.output_b = o.id)),
	(SELECT count(*) FROM battles bt WHERE bt.voted_at IS NOT NULL AND
		((bt.output_a = o.id AND bt.unlistenable IN ('a', 'both')) OR (bt.output_b = o.id AND bt.unlistenable IN ('b', 'both'))))`

func (s *Server) getBrief(w http.ResponseWriter, r *http.Request) {
	ctx := r.Context()
	id := r.PathValue("id")
	var b struct {
		ID     string          `json:"id"`
		Pool   string          `json:"pool"`
		Title  string          `json:"title"`
		Prompt string          `json:"prompt"`
		SHA256 string          `json:"sha256"`
		Meta   json.RawMessage `json:"meta"`
	}
	err := s.db.QueryRow(ctx, `SELECT id, pool, title, prompt, sha256, meta FROM briefs WHERE id = $1`, id).
		Scan(&b.ID, &b.Pool, &b.Title, &b.Prompt, &b.SHA256, &b.Meta)
	if isNotFound(err) {
		writeErr(w, http.StatusNotFound, "not_found", "No such brief.")
		return
	} else if err != nil {
		s.internal(w, err)
		return
	}
	pools, err := s.loadPools(ctx)
	if err != nil {
		s.internal(w, err)
		return
	}
	var pool *briefPool
	releases := []string{}
	for i := range pools {
		if pools[i].ID == b.Pool {
			pool = &pools[i]
			for _, rel := range pools[i].Releases {
				if slices.Contains(rel.briefs, b.ID) {
					releases = append(releases, rel.Version)
				}
			}
		}
	}
	exps, err := s.loadExperimentBriefs(ctx, pools)
	if err != nil {
		s.internal(w, err)
		return
	}
	type expTakes struct {
		experimentBriefs
		Takes []take `json:"takes"`
		// Audio is only playable where it cannot bias a blind vote.
		Listenable bool `json:"listenable"`
	}
	out := []expTakes{}
	for _, e := range exps {
		if !e.briefs[b.ID] {
			continue
		}
		listenable := e.Status == "closed"
		found := map[[2]any]take{}
		orows, err := s.db.Query(ctx, `SELECT o.system_id, o.take, o.duration_s, o.audio_key, coalesce(o.meta->>'model_version', ''), `+outputVotes+`
			FROM outputs o WHERE o.experiment_id = $1 AND o.brief_id = $2`, e.ID, b.ID)
		if err != nil {
			s.internal(w, err)
			return
		}
		for orows.Next() {
			var t take
			var key string
			if err := orows.Scan(&t.System, &t.Take, &t.Duration, &key, &t.Model, &t.Votes, &t.Unlistenable); err != nil {
				orows.Close()
				s.internal(w, err)
				return
			}
			t.Status = "imported"
			if listenable {
				t.AudioURL = mediaURL(key)
			}
			found[[2]any{t.System, t.Take}] = t
		}
		orows.Close()
		frows, err := s.db.Query(ctx, `SELECT system_id, take, note FROM output_failures
			WHERE experiment_id = $1 AND brief_id = $2`, e.ID, b.ID)
		if err != nil {
			s.internal(w, err)
			return
		}
		for frows.Next() {
			t := take{Status: "failed"}
			if err := frows.Scan(&t.System, &t.Take, &t.Note); err != nil {
				frows.Close()
				s.internal(w, err)
				return
			}
			found[[2]any{t.System, t.Take}] = t
		}
		frows.Close()
		// Takes generated on this machine but not imported yet (mib's manifest).
		for _, o := range s.manifestTakes(e.ID, b.ID) {
			if _, ok := found[[2]any{o.System, o.Take}]; !ok {
				found[[2]any{o.System, o.Take}] = o
			}
		}
		// Only takes that exist, in the experiment's system order, then any others.
		takes := []take{}
		order := append([]string{}, e.Systems...)
		for k := range found {
			if sys := k[0].(string); !slices.Contains(order, sys) {
				order = append(order, sys)
			}
		}
		for _, sys := range order {
			n := []take{}
			for k, t := range found {
				if k[0] == sys {
					n = append(n, t)
				}
			}
			slices.SortFunc(n, func(a, b take) int { return a.Take - b.Take })
			takes = append(takes, n...)
		}
		out = append(out, expTakes{experimentBriefs: e, Takes: takes, Listenable: listenable})
	}
	systemIDs := []string{}
	for _, e := range out {
		systemIDs = append(systemIDs, e.Systems...)
		for _, t := range e.Takes {
			systemIDs = append(systemIDs, t.System)
		}
	}
	systems, err := s.systemsByID(ctx, systemIDs)
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"brief": b, "pool": pool, "releases": releases, "experiments": out, "systems": systems,
	})
}
