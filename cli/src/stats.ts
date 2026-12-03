// Bradley-Terry ratings for pairwise listening battles.
//
// Ties and "both bad" count as half a win for each side. Ratings are fitted by
// Newton's method with a small ridge penalty (keeps sparse data stable), shown
// on an Elo-like scale centred at 1000, and bootstrapped over battles for 95%
// intervals on ratings and ranks.
//
// With `balance`, battles are weighted so every stratum (a task, for family
// leaderboards) carries the same total weight, whatever its vote count, and the
// bootstrap resamples within each stratum.

export const ELO_SCALE = 400 / Math.LN10;

export interface Battle {
	a: string;
	b: string;
	choice: 'a' | 'b' | 'tie' | 'both_bad' | string;
	stratum?: string;
}

export interface Row {
	system: string;
	battles: number;
	wins: number;
	losses: number;
	ties: number;
	both_bad: number;
	rating: number | null;
	ci_low?: number;
	ci_high?: number;
	rank_low?: number;
	rank_high?: number;
	win_rate?: number;
	rank?: number | null;
}

const score = (choice: string) => (choice === 'a' ? 1 : choice === 'b' ? 0 : 0.5);

/** Solve A x = b in place (Gaussian elimination with partial pivoting). */
function solve(A: Float64Array[], b: Float64Array): Float64Array {
	const n = b.length;
	for (let c = 0; c < n; c++) {
		let p = c;
		for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
		[A[c], A[p]] = [A[p], A[c]];
		[b[c], b[p]] = [b[p], b[c]];
		for (let r = c + 1; r < n; r++) {
			const f = A[r][c] / A[c][c];
			if (!f) continue;
			for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
			b[r] -= f * b[c];
		}
	}
	const x = new Float64Array(n);
	for (let r = n - 1; r >= 0; r--) {
		let s = b[r];
		for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k];
		x[r] = s / A[r][r];
	}
	return x;
}

/** Strengths (natural-log scale, mean zero) maximising the penalised, weighted likelihood. */
export function fit(ia: Int32Array, ib: Int32Array, sc: Float64Array, w: Float64Array, n: number, ridge = 0.05): Float64Array {
	const theta = new Float64Array(n);
	for (let iter = 0; iter < 100; iter++) {
		const grad = new Float64Array(n);
		const hess = Array.from({ length: n }, () => new Float64Array(n));
		for (let k = 0; k < sc.length; k++) {
			const a = ia[k], b = ib[k];
			const p = 1 / (1 + Math.exp(theta[b] - theta[a]));
			const r = w[k] * (sc[k] - p);
			grad[a] += r;
			grad[b] -= r;
			const h = w[k] * p * (1 - p);
			hess[a][a] += h;
			hess[b][b] += h;
			hess[a][b] -= h;
			hess[b][a] -= h;
		}
		for (let i = 0; i < n; i++) {
			grad[i] -= ridge * theta[i];
			hess[i][i] += ridge;
		}
		const step = solve(hess, grad);
		let max = 0;
		for (let i = 0; i < n; i++) {
			theta[i] += step[i];
			max = Math.max(max, Math.abs(step[i]));
		}
		if (max < 1e-8) break;
	}
	const mean = theta.reduce((s, v) => s + v, 0) / n;
	return theta.map((v) => v - mean);
}

/** Deterministic PRNG (mulberry32) so bootstraps are reproducible. */
function rng(seed: number) {
	let s = seed >>> 0;
	return () => {
		s = (s + 0x6d2b79f5) >>> 0;
		let t = s;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function percentile(values: number[], q: number): number {
	const v = [...values].sort((a, b) => a - b);
	const pos = (v.length - 1) * q;
	const lo = Math.floor(pos), hi = Math.ceil(pos);
	return v[lo] + (v[hi] - v[lo]) * (pos - lo);
}

const round = (v: number, d = 1) => Math.round(v * 10 ** d) / 10 ** d;

/** Leaderboard rows sorted by rating. Systems without battles get no rating. */
export function rate(systems: string[], battles: Battle[], opts: { bootstrap?: number; seed?: number; balance?: boolean } = {}): Row[] {
	const { bootstrap = 300, seed = 0, balance = false } = opts;
	const index = new Map(systems.map((s, i) => [s, i]));
	const n = systems.length;
	const rows = new Map<string, Row>(
		systems.map((s) => [s, { system: s, battles: 0, wins: 0, losses: 0, ties: 0, both_bad: 0, rating: null }])
	);
	const A: number[] = [], B: number[] = [], S: number[] = [], strata: string[] = [];
	for (const bt of battles) {
		if (!index.has(bt.a) || !index.has(bt.b) || bt.a === bt.b) continue;
		A.push(index.get(bt.a)!);
		B.push(index.get(bt.b)!);
		S.push(score(bt.choice));
		strata.push(bt.stratum ?? '');
		const ra = rows.get(bt.a)!, rb = rows.get(bt.b)!;
		ra.battles++;
		rb.battles++;
		if (bt.choice === 'a') (ra.wins++, rb.losses++);
		else if (bt.choice === 'b') (rb.wins++, ra.losses++);
		else {
			const key = bt.choice === 'tie' ? 'ties' : 'both_bad';
			ra[key]++;
			rb[key]++;
		}
	}
	const rated = systems.filter((s) => rows.get(s)!.battles > 0);
	if (A.length === 0 || rated.length < 2) return systems.map((s) => rows.get(s)!);

	const ia = Int32Array.from(A), ib = Int32Array.from(B), sc = Float64Array.from(S);
	const groups = new Map<string, number[]>();
	strata.forEach((k, i) => {
		const key = balance ? k : '';
		groups.set(key, [...(groups.get(key) ?? []), i]);
	});
	const weight = new Float64Array(sc.length);
	for (const members of groups.values()) for (const i of members) weight[i] = sc.length / (groups.size * members.length);

	const theta = fit(ia, ib, sc, weight, n);
	const rand = rng(seed);
	const boot: Float64Array[] = [];
	for (let k = 0; k < bootstrap; k++) {
		const pick: number[] = [];
		for (const m of groups.values()) for (let j = 0; j < m.length; j++) pick.push(m[Math.floor(rand() * m.length)]);
		const P = Int32Array.from(pick);
		boot.push(fit(P.map((i) => ia[i]), P.map((i) => ib[i]), Float64Array.from(pick, (i) => sc[i]), Float64Array.from(pick, (i) => weight[i]), n));
	}
	// Ranks within each bootstrap sample, among rated systems only.
	const has = systems.map((s) => rows.get(s)!.battles > 0);
	const ranks = boot.map((t) => {
		const order = systems.map((_, i) => i).sort((x, y) => (has[y] ? t[y] : -Infinity) - (has[x] ? t[x] : -Infinity));
		const r = new Array<number>(n);
		order.forEach((i, pos) => (r[i] = pos + 1));
		return r;
	});

	const out: Row[] = systems.map((s, i) => {
		const row = rows.get(s)!;
		if (!has[i]) return row;
		const samples = boot.map((t) => t[i]);
		const rs = ranks.map((r) => r[i]);
		return {
			...row,
			rating: round(1000 + ELO_SCALE * theta[i]),
			ci_low: round(1000 + ELO_SCALE * percentile(samples, 0.025)),
			ci_high: round(1000 + ELO_SCALE * percentile(samples, 0.975)),
			rank_low: Math.round(percentile(rs, 0.025)),
			rank_high: Math.round(percentile(rs, 0.975)),
			win_rate: round((row.wins + 0.5 * (row.ties + row.both_bad)) / row.battles, 3)
		};
	});
	out.sort((x, y) => (x.rating === null ? 1 : 0) - (y.rating === null ? 1 : 0) || (y.rating ?? 0) - (x.rating ?? 0));
	out.forEach((r, i) => (r.rank = r.rating !== null ? i + 1 : null));
	return out;
}
