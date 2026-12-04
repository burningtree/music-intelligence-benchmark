// mib web: the web app from this checkout, in development mode, on the
// production API and database, to try front-end changes on real data.
//
//   mib web                   http://localhost:5174, /api/* proxied to the server
//   mib web --login <user>    also prints a one-time sign-in link for localhost
//
// Passkeys belong to the production domain and do not work on localhost, so
// signing in goes through a one-time link (mib login-link) made for this port.
// Everything done here (votes, settings) happens on the real site.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { repoRoot } from './env.ts';
import { remote, remoteUrl } from './remote.ts';

const PORT = 5174; // not 5173, so it runs next to `mib server`

export async function web(login?: string) {
	const api = remoteUrl();
	const local = `http://localhost:${PORT}`;
	if (login) await remote(['login-link', login], { publicUrl: local });

	console.log(`→ web app at ${local}, API and data from ${api} (production: votes are real)`);
	// vite directly: `pnpm dev` pins :5173, and the lock check would refuse to run
	// next to the local stack's dev server, which is fine here (same sources).
	const child = spawn('pnpm', ['exec', 'vite', 'dev', '--port', String(PORT), '--strictPort', '--bypass-lock'], {
		cwd: join(repoRoot(), 'web'),
		stdio: 'inherit',
		env: { ...process.env, API_URL: api, API_ORIGIN: new URL(api).origin }
	});
	const stop = () => child.kill('SIGTERM');
	process.on('SIGINT', stop);
	process.on('SIGTERM', stop);
	await new Promise<void>((res) => child.on('exit', (code) => ((process.exitCode = code ?? 0), res())));
}
