// ratings / worker: leaderboards from votes, and the background job loop.
import { db, fail } from './env.ts';
import { type Battle, rate } from './stats.ts';

export const METHOD = 'bradley-terry · ties as half wins · ridge 0.05 · bootstrap 300';

/** Who cast the votes a board counts: people, or AI judges (service accounts).
 * The two are never pooled (spec: automatic scores are reported apart from human preference). */
export type Judges = 'human' | 'ai';
const JUDGES: Judges[] = ['human', 'ai'];

async function battles(experiments: string[], judges: Judges): Promise<Battle[]> {
	const kind = judges === 'ai' ? 'service' : 'person';
	const rows = await db()`SELECT oa.system_id AS a, ob.system_id AS b, bt.choice, bt.experiment_id FROM battles bt
		JOIN outputs oa ON oa.id = bt.output_a JOIN outputs ob ON ob.id = bt.output_b
		JOIN experiments e ON e.id = bt.experiment_id JOIN users u ON u.id = bt.user_id
		WHERE bt.experiment_id = ANY(${experiments}) AND bt.voted_at IS NOT NULL AND u.kind = ${kind}
			AND oa.system_id = ANY(e.systems) AND ob.system_id = ANY(e.systems)`; // votes on a removed system no longer count
	return rows.map((r) => ({ a: r.a, b: r.b, choice: r.choice, stratum: r.experiment_id }));
}

/** Rate one experiment, then refresh the leaderboard of its family. */
export async function compute(experiment: string, family = true): Promise<number> {
	const sql = db();
	const [row] = await sql`SELECT e.systems, t.family_code FROM experiments e
		JOIN tasks t ON t.id = e.task_id WHERE e.id = ${experiment}`;
	if (!row) fail(`unknown experiment '${experiment}'`);
	let n = 0;
	for (const judges of JUDGES) {
		const bs = await battles([experiment], judges);
		// An AI board is kept only once AI judges have voted (and then stays current).
		if (judges === 'ai' && !bs.length && !(await sql`SELECT 1 FROM leaderboards WHERE experiment_id = ${experiment} AND judges = 'ai' LIMIT 1`).length) continue;
		const rows = rate(row.systems, bs);
		await sql`INSERT INTO leaderboards (experiment_id, method, votes, rows, judges)
			VALUES (${experiment}, ${METHOD}, ${bs.length}, ${sql.json(rows as any)}, ${judges})`;
		console.log(`${experiment}: rated ${bs.length} ${judges} votes`);
		if (judges === 'human') n = bs.length;
	}
	if (family) await computeFamily(row.family_code);
	return n;
}

/** One ranking per family: Bradley-Terry over the pooled votes of all its
 * experiments (every vote compares two systems on the same brief, so votes from
 * different tasks can share one model). Each experiment carries equal weight,
 * never raw vote volume (spec: balanced rankings). */
export async function computeFamily(code: string): Promise<number> {
	const sql = db();
	const exps = await sql`SELECT e.id, e.systems FROM experiments e JOIN tasks t ON t.id = e.task_id
		WHERE t.family_code = ${code} AND e.status <> 'draft' ORDER BY e.id`;
	// No active experiment (all back in draft): publish an empty board, so an
	// earlier ranking never stays up on votes that no longer count.
	const ids = exps.map((e) => e.id as string);
	const systems = [...new Set(exps.flatMap((e) => e.systems as string[]))].sort();
	let n = 0;
	for (const judges of JUDGES) {
		const bs = ids.length ? await battles(ids, judges) : [];
		if (judges === 'ai' && !bs.length && !(await sql`SELECT 1 FROM leaderboards WHERE family_code = ${code} AND judges = 'ai' LIMIT 1`).length) continue;
		const rows = rate(systems, bs, { balance: true });
		await sql`INSERT INTO leaderboards (family_code, experiments, method, votes, rows, judges)
			VALUES (${code}, ${ids}, ${METHOD + ' · pooled, tasks weighted equally'}, ${bs.length}, ${sql.json(rows as any)}, ${judges})`;
		console.log(`${code}: rated ${bs.length} ${judges} votes from ${ids.length} experiments`);
		if (judges === 'human') n = bs.length;
	}
	return n;
}

export async function computeAll() {
	const sql = db();
	// Drafts too: a draft's earlier board must follow when its counted votes change.
	const exps = await sql`SELECT id FROM experiments ORDER BY id`;
	const fams = await sql`SELECT DISTINCT t.family_code FROM experiments e JOIN tasks t ON t.id = e.task_id ORDER BY 1`;
	for (const e of exps) await compute(e.id, false);
	for (const f of fams) await computeFamily(f.family_code);
}

/** Claim queued jobs (FOR UPDATE SKIP LOCKED) and run them. Safe to run several. */
export async function worker(pollMs = 5000) {
	const sql = db();
	const handlers: Record<string, (p: any) => Promise<unknown>> = { ratings: (p) => compute(p.experiment) };
	console.log('worker started; waiting for jobs');
	let stop = false;
	process.on('SIGINT', () => (stop = true));
	process.on('SIGTERM', () => (stop = true));
	while (!stop) {
		const [job] = await sql`UPDATE jobs SET status = 'running', attempts = attempts + 1, updated_at = now()
			WHERE id = (SELECT id FROM jobs WHERE status = 'queued' AND run_after <= now()
				ORDER BY run_after FOR UPDATE SKIP LOCKED LIMIT 1)
			RETURNING id, kind, payload`;
		if (!job) {
			await Bun.sleep(pollMs);
			continue;
		}
		let status = 'done', error: string | null = null;
		try {
			const handler = handlers[job.kind];
			if (!handler) throw new Error(`unknown job kind ${job.kind}`);
			await handler(job.payload);
		} catch (e) {
			// Keep the worker alive; the error is stored on the job.
			status = 'failed';
			error = String(e);
			console.log(`job ${job.id} failed: ${error}`);
		}
		await sql`UPDATE jobs SET status = ${status}, error = ${error}, updated_at = now() WHERE id = ${job.id}`;
	}
}
