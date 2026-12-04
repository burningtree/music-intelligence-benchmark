package server

// XP: experience points for judging (migration 0015). The rules for how much a
// vote earns live in the database function award_battle_xp, versioned with the
// migrations; this file adds levels and the Judges board. XP never changes a
// vote's weight, and nothing rewards agreeing with other judges.

import (
	"context"
	"net/http"
	"time"
)

// A level is reached at XP; names describe contribution, not expertise.
type level struct {
	XP    int
	Title string
}

// A vote earns 10–20 XP: level 2 takes a handful of battles, level 7 thousands.
var levels = []level{
	{0, "Newcomer"},
	{100, "Judge"},
	{300, "Regular judge"},
	{1000, "Seasoned judge"},
	{3000, "Senior judge"},
	{10000, "Master judge"},
	{30000, "Legendary judge"},
}

type xpInfo struct {
	Total int    `json:"total"`
	Level int    `json:"level"` // 1-based
	Title string `json:"title"`
	// The XP where this level starts and the next begins (nil at the top), for progress bars.
	From int  `json:"from"`
	Next *int `json:"next"`
}

func xpFor(total int) xpInfo {
	i := 0
	for i+1 < len(levels) && total >= levels[i+1].XP {
		i++
	}
	x := xpInfo{Total: total, Level: i + 1, Title: levels[i].Title, From: levels[i].XP}
	if i+1 < len(levels) {
		next := levels[i+1].XP
		x.Next = &next
	}
	return x
}

// awardBattleXP adds a voted battle's XP (idempotent) and returns how much it added.
func (s *Server) awardBattleXP(ctx context.Context, battleID string) (int, error) {
	var gained int
	err := s.db.QueryRow(ctx, `SELECT award_battle_xp($1)`, battleID).Scan(&gained)
	return gained, err
}

// ── the Judges board ─────────────────────────────────────────

type judgeRow struct {
	Rank      int     `json:"rank"`
	Username  string  `json:"username"`
	AvatarURL *string `json:"avatarUrl"`
	Note      string  `json:"note,omitempty"`
	XP        int     `json:"xp"`      // in the period
	Battles   int     `json:"battles"` // judged in the period
	Level     xpInfo  `json:"level"`   // from all-time XP
}

var judgePeriods = map[string]time.Duration{"week": 7 * 24 * time.Hour, "month": 30 * 24 * time.Hour}

// judges: who judged most, by XP earned in the last 7 or 30 days or all time.
// People and AI judges are ranked apart; guests are not listed.
func (s *Server) judges(w http.ResponseWriter, r *http.Request) {
	period := r.URL.Query().Get("period")
	since := time.Time{}
	if d, ok := judgePeriods[period]; ok {
		since = time.Now().Add(-d)
	} else {
		period = "all"
	}
	board := func(kind string, limit int) ([]judgeRow, error) {
		rows, err := s.db.Query(r.Context(), `SELECT u.username, u.avatar_key, coalesce(u.note, ''), u.xp,
				sum(e.amount)::int AS gained, count(*) FILTER (WHERE e.kind = 'battle.judged')::int AS battles
			FROM xp_events e JOIN users u ON u.id = e.user_id
			WHERE u.kind = $1 AND e.created_at >= $2
			GROUP BY u.id HAVING sum(e.amount) > 0
			ORDER BY gained DESC, battles DESC, min(e.created_at) LIMIT $3`, kind, since, limit)
		if err != nil {
			return nil, err
		}
		defer rows.Close()
		out := []judgeRow{}
		for rows.Next() {
			var j judgeRow
			var avatar *string
			var total int
			if err := rows.Scan(&j.Username, &avatar, &j.Note, &total, &j.XP, &j.Battles); err != nil {
				return nil, err
			}
			if avatar != nil {
				u := mediaURL(*avatar)
				j.AvatarURL = &u
			}
			if kind != "service" {
				j.Note = ""
			}
			j.Level = xpFor(total)
			j.Rank = len(out) + 1
			out = append(out, j)
		}
		return out, rows.Err()
	}
	people, err := board("person", 100)
	if err != nil {
		s.internal(w, err)
		return
	}
	ai, err := board("service", 50)
	if err != nil {
		s.internal(w, err)
		return
	}
	levelList := make([]map[string]any, len(levels))
	for i, l := range levels {
		levelList[i] = map[string]any{"level": i + 1, "title": l.Title, "xp": l.XP}
	}
	writeJSON(w, http.StatusOK, map[string]any{"period": period, "people": people, "ai": ai, "levels": levelList})
}
