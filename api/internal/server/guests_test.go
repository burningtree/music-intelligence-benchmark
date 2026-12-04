package server

import (
	"context"
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"os"
	"slices"
	"strings"
	"testing"
	"time"
)

// TestGuestFlow: a guest votes like anyone, sees its history and taste, is never
// rated, can register into the same account (votes then count), or be removed.
func TestGuestFlow(t *testing.T) {
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		dbURL = "postgres://mib@localhost:54329/mib?sslmode=disable"
	}
	ctx := context.Background()
	srv, err := New(ctx, Config{
		DatabaseURL: dbURL, MediaDir: t.TempDir(), RPID: "localhost", RPName: "MIB test",
		Origins: []string{testOrigin}, SessionTTL: time.Hour,
	}, slog.New(slog.NewTextHandler(io.Discard, nil)))
	if err != nil {
		t.Skipf("database not available: %v", err)
	}
	defer srv.Close()
	ts := httptest.NewServer(srv.Handler())
	defer ts.Close()
	newClient := func() *client {
		jar, _ := cookiejar.New(nil)
		return &client{t: t, base: ts.URL, http: &http.Client{Jar: jar}}
	}
	c := newClient()

	var me Me
	if code := c.do("POST", "/api/guest", nil, &me); code != 200 || me.Kind != "guest" || !strings.HasPrefix(me.Username, guestPrefix) {
		t.Fatalf("guest: %d %+v", code, me)
	}
	guestName := me.Username
	var again Me
	c.do("POST", "/api/guest", nil, &again)
	if again.Username != guestName {
		t.Fatal("a browser with a guest must keep it")
	}
	registered := fmt.Sprintf("test-g%d", time.Now().UnixNano()%1_000_000_000)
	defer func() {
		for _, n := range []string{guestName, registered} {
			_, _ = srv.db.Exec(ctx, `DELETE FROM battles WHERE user_id IN (SELECT id FROM users WHERE username = $1)`, n)
			_, _ = srv.db.Exec(ctx, `DELETE FROM users WHERE username = $1`, n)
		}
	}()

	// Guests only vote: no profile edits, no passkeys, no guest- names for people.
	if code := c.do("PATCH", "/api/me", map[string]string{"bio": "x"}, nil); code != 403 {
		t.Fatalf("guest bio: want 403, got %d", code)
	}
	if code := c.do("POST", "/api/me/passkeys/begin", nil, nil); code != 403 {
		t.Fatalf("guest passkey: want 403, got %d", code)
	}
	if validateUsername("guest-abc") == "" {
		t.Fatal("guest- names must be reserved")
	}

	exp := "test-" + registered
	var task string
	var systems, briefs []string
	_ = srv.db.QueryRow(ctx, `SELECT id FROM tasks ORDER BY id LIMIT 1`).Scan(&task)
	_ = srv.db.QueryRow(ctx, `SELECT coalesce(array_agg(id), '{}') FROM (SELECT id FROM systems ORDER BY id LIMIT 2) s`).Scan(&systems)
	_ = srv.db.QueryRow(ctx, `SELECT coalesce(array_agg(id), '{}') FROM (SELECT id FROM briefs ORDER BY id LIMIT 2) b`).Scan(&briefs)
	if task == "" || len(systems) < 2 || len(briefs) < 2 {
		t.Skip("no task, systems or briefs in the database (run `make sync`)")
	}
	defer func() {
		for _, q := range []string{
			`DELETE FROM jobs WHERE payload->>'experiment' = $1`, `DELETE FROM battles WHERE experiment_id = $1`,
			`DELETE FROM outputs WHERE experiment_id = $1`, `DELETE FROM leaderboards WHERE experiment_id = $1`,
			`DELETE FROM experiments WHERE id = $1`,
		} {
			_, _ = srv.db.Exec(ctx, q, exp)
		}
	}()
	if _, err := srv.db.Exec(ctx, `INSERT INTO experiments (id, task_id, status, systems) VALUES ($1, $2, 'active', $3)`, exp, task, systems); err != nil {
		t.Fatal(err)
	}
	for _, sys := range systems {
		for _, br := range briefs {
			if _, err := srv.db.Exec(ctx, `INSERT INTO outputs (experiment_id, system_id, brief_id, take, source_sha256, audio_key, duration_s)
				VALUES ($1, $2, $3, 1, 'test', 'test/none.m4a', 20)`, exp, sys, br); err != nil {
				t.Fatal(err)
			}
		}
	}

	// A guest battle and vote, under the usual rules.
	var bt battleResp
	if code := c.do("POST", "/api/battles", map[string]string{"experiment": exp}, &bt); code != 201 {
		t.Fatalf("guest battle: %d", code)
	}
	need := bt.Protocol.Rules.RequireListenSeconds
	if code := c.do("POST", "/api/battles/"+bt.ID+"/vote", map[string]any{"choice": "a", "adherence": "a", "listenA": need - 1, "listenB": need}, nil); code != 400 {
		t.Fatalf("guest vote without listening: want 400, got %d", code)
	}
	var rev map[string]revealSide
	if code := c.do("POST", "/api/battles/"+bt.ID+"/vote", map[string]any{"choice": "a", "adherence": "a", "listenA": need, "listenB": need}, &rev); code != 200 {
		t.Fatalf("guest vote: %d", code)
	}
	// XP: 10 for the vote, plus the listening bonus: the test songs are 20 s, so
	// each counts up to 20 s heard, and the less-heard one sets the share.
	wantXP := 10 + int(10*min(1, need/20)+1e-9)
	if code := c.do("GET", "/api/me", nil, &me); code != 200 || me.XP.Total != wantXP || me.XP.Level != 1 || me.XP.Next == nil {
		t.Fatalf("guest xp: want %d, got %+v", wantXP, me.XP)
	}
	if again, _ := srv.awardBattleXP(ctx, bt.ID); again != 0 {
		t.Fatal("xp must be awarded once per battle")
	}
	var jobs int
	_ = srv.db.QueryRow(ctx, `SELECT count(*) FROM jobs WHERE payload->>'experiment' = $1`, exp).Scan(&jobs)
	if jobs != 0 {
		t.Fatal("a guest vote must not queue ratings")
	}
	var exps experimentSummary
	c.do("GET", "/api/experiments/"+exp, nil, &exps)
	if exps.Votes != 0 {
		t.Fatalf("guest votes must not be counted publicly: %d", exps.Votes)
	}

	// History and taste.
	var hist struct {
		Battles []historyItem `json:"battles"`
	}
	if code := c.do("GET", "/api/me/battles", nil, &hist); code != 200 || len(hist.Battles) != 1 ||
		hist.Battles[0].A.Name != rev["a"].Name || hist.Battles[0].Choice != "a" || strings.Contains(hist.Battles[0].ID, "-") {
		t.Fatalf("history: %d %+v", code, hist)
	}
	var taste []tasteBoard
	if code := c.do("GET", "/api/me/taste", nil, &taste); code != 200 || len(taste) != 1 || taste[0].Votes != 1 || len(taste[0].Systems) != 2 {
		t.Fatalf("taste: %d %+v", code, taste)
	}
	if top := taste[0].Systems[0]; top.System != rev["a"].ID || top.Wins != 1 || top.Score != 1 {
		t.Fatalf("taste order: %+v", taste[0].Systems)
	}
	var public []tasteBoard
	if code := newClient().do("GET", "/api/users/"+guestName+"/taste", nil, &public); code != 200 || len(public) != 1 {
		t.Fatalf("public taste: %d %+v", code, public)
	}

	// Registering keeps the account: same history, now a person, votes rated.
	priv, _ := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	key := &softKey{priv: priv, credID: make([]byte, 32)}
	_, _ = rand.Read(key.credID)
	var reg struct {
		Challenge string `json:"challenge"`
	}
	if code := c.do("POST", "/api/auth/register/begin", map[string]string{"username": registered}, &reg); code != 200 {
		t.Fatalf("register begin: %d", code)
	}
	if code := c.do("POST", "/api/auth/register/finish", key.attestation(reg.Challenge), nil); code != 201 {
		t.Fatalf("register finish: %d", code)
	}
	if code := c.do("GET", "/api/me", nil, &me); code != 200 || me.Username != registered || me.Kind != "person" || me.Votes != 1 || me.XP.Total != wantXP {
		t.Fatalf("me after registering: %d %+v", code, me)
	}
	// The Judges board lists people, never guests.
	var board struct {
		People []judgeRow `json:"people"`
	}
	if code := c.do("GET", "/api/judges?period=week", nil, &board); code != 200 || !slices.ContainsFunc(board.People, func(j judgeRow) bool { return j.Username == registered && j.XP == wantXP && j.Battles == 1 }) {
		t.Fatalf("judges board: %d %+v", code, board.People)
	}
	_ = srv.db.QueryRow(ctx, `SELECT count(*) FROM jobs WHERE payload->>'experiment' = $1 AND status = 'queued'`, exp).Scan(&jobs)
	if jobs != 1 {
		t.Fatalf("registering must queue ratings for its votes, got %d jobs", jobs)
	}
	c.do("GET", "/api/experiments/"+exp, nil, &exps)
	if exps.Votes != 1 {
		t.Fatalf("registered votes count: %d", exps.Votes)
	}
	if code := c.do("DELETE", "/api/me", nil, nil); code != 403 {
		t.Fatalf("removing a registered account here: want 403, got %d", code)
	}

	// Another browser's guest removes itself, with its battles.
	g := newClient()
	var g2 Me
	g.do("POST", "/api/guest", nil, &g2)
	var b2 battleResp
	g.do("POST", "/api/battles", map[string]string{"experiment": exp}, &b2)
	if code := g.do("DELETE", "/api/me", nil, nil); code != 204 {
		t.Fatalf("remove guest: %d", code)
	}
	if code := g.do("GET", "/api/me", nil, nil); code != 401 {
		t.Fatalf("me after removal: want 401, got %d", code)
	}
	var left int
	_ = srv.db.QueryRow(ctx, `SELECT count(*) FROM users WHERE username = $1`, g2.Username).Scan(&left)
	if left != 0 {
		t.Fatal("removed guest still exists")
	}
}
