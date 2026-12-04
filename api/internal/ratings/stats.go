// Package ratings turns listening votes into leaderboards.
//
// stats.go holds the statistics: Bradley-Terry ratings for pairwise battles.
// Ties and "both bad" count as half a win for each side. Ratings are fitted by
// Newton's method with a small ridge penalty (keeps sparse data stable), shown
// on an Elo-like scale centred at 1000, and bootstrapped over battles for 95%
// intervals on ratings and ranks.
//
// With Balance, battles are weighted so every stratum (a task, for family
// leaderboards) carries the same total weight, whatever its vote count, and the
// bootstrap resamples within each stratum.
//
// Ported from the TypeScript implementation (cli/src/stats.ts) step for step,
// including its random generator and rounding, so it gives the same numbers.
package ratings

import (
	"math"
	"sort"
)

// EloScale converts natural-log strengths to Elo-like points.
var EloScale = 400 / math.Ln10

// Battle is one counted vote between two systems.
type Battle struct {
	A, B    string
	Choice  string // a, b, tie or both_bad
	Stratum string // the experiment, for balanced family boards
}

// Row is one leaderboard line, stored as JSON in leaderboards.rows.
type Row struct {
	System   string   `json:"system"`
	Battles  int      `json:"battles"`
	Wins     int      `json:"wins"`
	Losses   int      `json:"losses"`
	Ties     int      `json:"ties"`
	BothBad  int      `json:"both_bad"`
	Rating   *float64 `json:"rating"`
	CILow    *float64 `json:"ci_low,omitempty"`
	CIHigh   *float64 `json:"ci_high,omitempty"`
	RankLow  *int     `json:"rank_low,omitempty"`
	RankHigh *int     `json:"rank_high,omitempty"`
	WinRate  *float64 `json:"win_rate,omitempty"`
	Rank     *int     `json:"rank"`
}

// Options for Rate; the zero value means 300 bootstrap samples, seed 0, unbalanced.
type Options struct {
	Bootstrap int // 0 means 300; use -1 for none
	Seed      uint32
	Balance   bool
}

func score(choice string) float64 {
	switch choice {
	case "a":
		return 1
	case "b":
		return 0
	}
	return 0.5
}

// solve solves A x = b in place (Gaussian elimination with partial pivoting).
func solve(A [][]float64, b []float64) []float64 {
	n := len(b)
	for c := 0; c < n; c++ {
		p := c
		for r := c + 1; r < n; r++ {
			if math.Abs(A[r][c]) > math.Abs(A[p][c]) {
				p = r
			}
		}
		A[c], A[p] = A[p], A[c]
		b[c], b[p] = b[p], b[c]
		for r := c + 1; r < n; r++ {
			f := A[r][c] / A[c][c]
			if f == 0 || math.IsNaN(f) { // JavaScript's !f
				continue
			}
			for k := c; k < n; k++ {
				A[r][k] -= f * A[c][k]
			}
			b[r] -= f * b[c]
		}
	}
	x := make([]float64, n)
	for r := n - 1; r >= 0; r-- {
		s := b[r]
		for k := r + 1; k < n; k++ {
			s -= A[r][k] * x[k]
		}
		x[r] = s / A[r][r]
	}
	return x
}

// fit returns strengths (natural-log scale, mean zero) maximising the
// penalised, weighted likelihood.
func fit(ia, ib []int, sc, w []float64, n int, ridge float64) []float64 {
	theta := make([]float64, n)
	for iter := 0; iter < 100; iter++ {
		grad := make([]float64, n)
		hess := make([][]float64, n)
		for i := range hess {
			hess[i] = make([]float64, n)
		}
		for k := range sc {
			a, b := ia[k], ib[k]
			p := 1 / (1 + math.Exp(theta[b]-theta[a]))
			r := w[k] * (sc[k] - p)
			grad[a] += r
			grad[b] -= r
			h := w[k] * p * (1 - p)
			hess[a][a] += h
			hess[b][b] += h
			hess[a][b] -= h
			hess[b][a] -= h
		}
		for i := 0; i < n; i++ {
			grad[i] -= ridge * theta[i]
			hess[i][i] += ridge
		}
		step := solve(hess, grad)
		max := 0.0
		for i := 0; i < n; i++ {
			theta[i] += step[i]
			max = math.Max(max, math.Abs(step[i]))
		}
		if max < 1e-8 {
			break
		}
	}
	mean := 0.0
	for _, v := range theta {
		mean += v
	}
	mean /= float64(n)
	for i := range theta {
		theta[i] -= mean
	}
	return theta
}

// mulberry32, as in the TypeScript version, so bootstraps are reproducible.
func rng(seed uint32) func() float64 {
	s := seed
	return func() float64 {
		s += 0x6d2b79f5
		t := s
		t = (t ^ (t >> 15)) * (t | 1)
		t ^= t + (t^(t>>7))*(t|61)
		return float64(t^(t>>14)) / 4294967296
	}
}

func percentile(values []float64, q float64) float64 {
	v := append([]float64(nil), values...)
	sort.Float64s(v)
	pos := float64(len(v)-1) * q
	lo, hi := int(math.Floor(pos)), int(math.Ceil(pos))
	return v[lo] + (v[hi]-v[lo])*(pos-float64(lo))
}

// jsRound is JavaScript's Math.round (halves round up), to d decimals.
func jsRound(v float64, d int) float64 {
	m := math.Pow(10, float64(d))
	return math.Floor(v*m+0.5) / m
}

// Rate returns leaderboard rows sorted by rating. Systems without battles get no rating.
func Rate(systems []string, battles []Battle, o Options) []Row {
	bootstrap := o.Bootstrap
	if bootstrap == 0 {
		bootstrap = 300
	} else if bootstrap < 0 {
		bootstrap = 0
	}
	index := map[string]int{}
	for i, s := range systems {
		index[s] = i
	}
	n := len(systems)
	rows := make([]Row, n)
	for i, s := range systems {
		rows[i] = Row{System: s}
	}
	var A, B []int
	var S []float64
	var strata []string
	for _, bt := range battles {
		ia, okA := index[bt.A]
		ib, okB := index[bt.B]
		if !okA || !okB || bt.A == bt.B {
			continue
		}
		A, B = append(A, ia), append(B, ib)
		S = append(S, score(bt.Choice))
		strata = append(strata, bt.Stratum)
		ra, rb := &rows[ia], &rows[ib]
		ra.Battles++
		rb.Battles++
		switch bt.Choice {
		case "a":
			ra.Wins++
			rb.Losses++
		case "b":
			rb.Wins++
			ra.Losses++
		case "tie":
			ra.Ties++
			rb.Ties++
		default:
			ra.BothBad++
			rb.BothBad++
		}
	}
	rated := 0
	has := make([]bool, n)
	for i := range rows {
		if rows[i].Battles > 0 {
			has[i] = true
			rated++
		}
	}
	if len(A) == 0 || rated < 2 {
		return rows
	}

	// Strata in order of first appearance (as a JavaScript Map keeps them).
	var keys []string
	groups := map[string][]int{}
	for i, k := range strata {
		if !o.Balance {
			k = ""
		}
		if _, ok := groups[k]; !ok {
			keys = append(keys, k)
		}
		groups[k] = append(groups[k], i)
	}
	weight := make([]float64, len(S))
	for _, k := range keys {
		m := groups[k]
		for _, i := range m {
			weight[i] = float64(len(S)) / (float64(len(keys)) * float64(len(m)))
		}
	}

	const ridge = 0.05
	theta := fit(A, B, S, weight, n, ridge)
	rand := rng(o.Seed)
	boot := make([][]float64, 0, bootstrap)
	for k := 0; k < bootstrap; k++ {
		var pick []int
		for _, key := range keys {
			m := groups[key]
			for j := 0; j < len(m); j++ {
				pick = append(pick, m[int(math.Floor(rand()*float64(len(m))))])
			}
		}
		pa, pb := make([]int, len(pick)), make([]int, len(pick))
		ps, pw := make([]float64, len(pick)), make([]float64, len(pick))
		for j, i := range pick {
			pa[j], pb[j], ps[j], pw[j] = A[i], B[i], S[i], weight[i]
		}
		boot = append(boot, fit(pa, pb, ps, pw, n, ridge))
	}
	// Ranks within each bootstrap sample, among rated systems only.
	key := func(t []float64, i int) float64 {
		if has[i] {
			return t[i]
		}
		return math.Inf(-1)
	}
	ranks := make([][]int, len(boot))
	for bi, t := range boot {
		order := make([]int, n)
		for i := range order {
			order[i] = i
		}
		sort.SliceStable(order, func(x, y int) bool { return key(t, order[x]) > key(t, order[y]) })
		r := make([]int, n)
		for pos, i := range order {
			r[i] = pos + 1
		}
		ranks[bi] = r
	}

	for i := range rows {
		if !has[i] {
			continue
		}
		samples := make([]float64, len(boot))
		rs := make([]float64, len(boot))
		for bi := range boot {
			samples[bi] = boot[bi][i]
			rs[bi] = float64(ranks[bi][i])
		}
		row := &rows[i]
		f := func(v float64) *float64 { return &v }
		iv := func(v int) *int { return &v }
		row.Rating = f(jsRound(1000+EloScale*theta[i], 1))
		if len(boot) > 0 {
			row.CILow = f(jsRound(1000+EloScale*percentile(samples, 0.025), 1))
			row.CIHigh = f(jsRound(1000+EloScale*percentile(samples, 0.975), 1))
			row.RankLow = iv(int(jsRound(percentile(rs, 0.025), 0)))
			row.RankHigh = iv(int(jsRound(percentile(rs, 0.975), 0)))
		}
		row.WinRate = f(jsRound((float64(row.Wins)+0.5*float64(row.Ties+row.BothBad))/float64(row.Battles), 3))
	}
	sort.SliceStable(rows, func(x, y int) bool {
		rx, ry := rows[x].Rating, rows[y].Rating
		if (rx == nil) != (ry == nil) {
			return rx != nil
		}
		if rx == nil {
			return false
		}
		return *rx > *ry
	})
	for i := range rows {
		if rows[i].Rating != nil {
			r := i + 1
			rows[i].Rank = &r
		}
	}
	return rows
}
