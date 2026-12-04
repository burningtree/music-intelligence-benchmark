package ratings

import (
	"math"
	"testing"
)

func rep(n int, b Battle) []Battle {
	out := make([]Battle, n)
	for i := range out {
		out[i] = b
	}
	return out
}

func TestStrongerSystemRanksFirst(t *testing.T) {
	var bs []Battle
	bs = append(bs, rep(30, Battle{A: "x", B: "y", Choice: "a"})...)
	bs = append(bs, rep(10, Battle{A: "x", B: "y", Choice: "b"})...)
	bs = append(bs, rep(25, Battle{A: "y", B: "z", Choice: "a"})...)
	bs = append(bs, rep(15, Battle{A: "y", B: "z", Choice: "b"})...)
	rows := Rate([]string{"x", "y", "z"}, bs, Options{Bootstrap: 50})
	if rows[0].System != "x" || rows[1].System != "y" || rows[2].System != "z" {
		t.Fatalf("order: %v %v %v", rows[0].System, rows[1].System, rows[2].System)
	}
	if !(*rows[0].CILow < *rows[0].Rating && *rows[0].Rating < *rows[0].CIHigh) || rows[0].Battles != 40 {
		t.Fatalf("interval or count: %+v", rows[0])
	}
}

func TestUnratedSystemsHaveNoRating(t *testing.T) {
	rows := Rate([]string{"x", "y", "z"}, []Battle{{A: "x", B: "y", Choice: "tie"}}, Options{Bootstrap: 10})
	for _, r := range rows {
		if r.System == "z" && r.Rating != nil {
			t.Fatal("z has no battles but got a rating")
		}
	}
}

func TestBalanceWeightsTasksEqually(t *testing.T) {
	bs := append(rep(90, Battle{A: "x", B: "y", Choice: "a", Stratum: "big"}), rep(10, Battle{A: "x", B: "y", Choice: "b", Stratum: "small"})...)
	by := func(rows []Row) map[string]float64 {
		m := map[string]float64{}
		for _, r := range rows {
			m[r.System] = *r.Rating
		}
		return m
	}
	raw := by(Rate([]string{"x", "y"}, bs, Options{Bootstrap: 20}))
	bal := by(Rate([]string{"x", "y"}, bs, Options{Bootstrap: 20, Balance: true}))
	if raw["x"] <= raw["y"]+200 || math.Abs(bal["x"]-bal["y"]) >= 1 {
		t.Fatalf("raw %v, balanced %v", raw, bal)
	}
}

// The generator must match JavaScript's mulberry32 bit for bit (values from
// running the TypeScript version with seed 0).
func TestRNGMatchesJavaScript(t *testing.T) {
	r := rng(0)
	want := []float64{0.26642920868471265, 0.0003297457005828619, 0.2232720274478197}
	for i, w := range want {
		if got := r(); got != w {
			t.Fatalf("value %d: got %v, want %v", i, got, w)
		}
	}
}
