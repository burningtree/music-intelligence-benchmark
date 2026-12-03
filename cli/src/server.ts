// mib server: the local development stack in one terminal. Starts Postgres if it
// is not running, applies migrations, then runs the Go API (:8787) and the web
// app (:5173) side by side, each line prefixed with its name. Ctrl-C stops both;
// if one of them exits, the other is stopped too. Uses the Makefile's targets,
// so ports, DATABASE_URL and MEDIA_DIR are the same as `make api` / `make web`.
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '..', '..');

const COLOR: Record<string, string> = { api: '\x1b[36m', web: '\x1b[35m', worker: '\x1b[33m' };
const RESET = '\x1b[0m';
const tty = process.stdout.isTTY;

function prefixed(name: string, stream: NodeJS.ReadableStream, out: NodeJS.WriteStream) {
	const tag = tty ? `${COLOR[name] ?? ''}[${name}]${RESET} ` : `[${name}] `;
	let buf = '';
	stream.setEncoding('utf8');
	stream.on('data', (chunk: string) => {
		buf += chunk;
		const lines = buf.split('\n');
		buf = lines.pop()!;
		for (const line of lines) out.write(tag + line + '\n');
	});
	stream.on('end', () => buf && out.write(tag + buf + '\n'));
}

/** A make target that must succeed before the servers start. */
function step(target: string) {
	const r = spawnSync('make', ['--no-print-directory', target], { cwd: ROOT, stdio: 'inherit' });
	if (r.status !== 0) {
		console.error(`mib server: \`make ${target}\` failed`);
		process.exit(r.status ?? 1);
	}
}

export async function server(opts: { worker?: boolean } = {}) {
	step('db-start');
	step('migrate');

	const names = ['api', 'web', ...(opts.worker ? ['worker'] : [])];
	const children = new Map<string, ChildProcess>();
	let stopping = false;

	// Each runs in its own process group, so stopping it also stops what make
	// started under it (go run's binary, vite).
	const stop = (code: number) => {
		if (stopping) return;
		stopping = true;
		for (const c of children.values()) {
			try {
				if (c.pid) process.kill(-c.pid, 'SIGTERM');
			} catch {
				/* already gone */
			}
		}
		setTimeout(() => {
			for (const c of children.values()) {
				try {
					if (c.pid) process.kill(-c.pid, 'SIGKILL');
				} catch {
					/* already gone */
				}
			}
			process.exit(code);
		}, 3000).unref();
		Promise.all([...children.values()].map((c) => new Promise((res) => (c.exitCode !== null ? res(null) : c.on('exit', res))))).then(() =>
			process.exit(code)
		);
	};
	process.on('SIGINT', () => stop(0));
	process.on('SIGTERM', () => stop(0));

	for (const name of names) {
		const c = spawn('make', ['--no-print-directory', name], { cwd: ROOT, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
		children.set(name, c);
		prefixed(name, c.stdout!, process.stdout);
		prefixed(name, c.stderr!, process.stderr);
		c.on('exit', (code, signal) => {
			if (stopping) return;
			console.error(`mib server: ${name} stopped (${signal ?? `exit ${code}`}); stopping the others`);
			stop(code || 1);
		});
	}

	console.log(`mib server: api http://localhost:8787 · web http://localhost:5173${opts.worker ? ' · worker' : ''} (Ctrl-C stops all)`);
	await new Promise(() => {}); // runs until stopped
}
