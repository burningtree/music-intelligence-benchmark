#!/usr/bin/env bun
// mib: the Music Intelligence Benchmark command line.
import { parseArgs } from 'node:util';
import { importOutputs, plan } from './audio.ts';
import { release, sync, validate } from './catalog.ts';
import { CliError, closeDb, db, fail } from './env.ts';
import { callTool, generate, listTools, login, logoutSystem, missingBriefs } from './generate.ts';
import { compute, computeAll, worker } from './ratings.ts';
import { server } from './server.ts';
import { deploy, remote } from './remote.ts';
import { randomBytes, createHash } from 'node:crypto';

const HELP = `mib — Music Intelligence Benchmark tools

Development
  server [--worker]                start the local stack: Postgres (if needed) and migrations,
                                   then the API (:8787) and web app (:5173); --worker also runs
                                   the background jobs. Ctrl-C stops everything

Benchmark
  validate                         check benchmark/*.yaml against the schemas and each other
  sync                             load benchmark/*.yaml into the database
  release <pool>                   freeze the current briefs of a pool as the next release

Generation
  plan <experiment>                write the generation checklist and prompts
  brief generate <brief…> --model <system> [--experiment <id>] [--take <n>] [--import] [--dry-run]
                                   generate takes through the system's MCP server or local API
  brief generate --all --model <system> --experiment <id> [--limit <n>] [--import]
                                   every brief that still needs a take from the system
  systems tools <system>           list the tools of a system's MCP server
  systems call <system> <tool> [json]
                                   call one tool and print the raw result
  systems login <system>           sign in to a system's MCP server (OAuth, opens the browser)
  systems logout <system>          forget the stored sign-in
  import <experiment>              import generated audio

Results
  ratings [experiment]             recompute leaderboards
  worker                           run background jobs

Admin
  admin [username] [--revoke]      let a user open the admin pages (battle log); no name lists admins
  login-link <username>            a one-time sign-in link (30 min) to add a passkey, e.g. after
                                   moving to a new domain

Server (settings in remote.env)
  remote <command…>                run a command against the server's database, then upload new
                                   audio: mib remote import <experiment>, mib remote ratings
  deploy                           update the server to the latest main and restart it

Systems are named as in benchmark/systems: ace-music/v1 or ace-music__v1.`;

async function main(argv: string[]) {
	// Everything after "remote" is another mib command, with its own options.
	if (argv[0] === 'remote') return remote(argv.slice(1));
	const { values: o, positionals: [cmd, ...rest] } = parseArgs({
		args: argv,
		allowPositionals: true,
		options: {
			model: { type: 'string', short: 'm' },
			experiment: { type: 'string', short: 'e' },
			take: { type: 'string' },
			all: { type: 'boolean' },
			limit: { type: 'string' },
			import: { type: 'boolean' },
			'dry-run': { type: 'boolean' },
			revoke: { type: 'boolean' },
			worker: { type: 'boolean' },
			help: { type: 'boolean', short: 'h' }
		}
	});
	const need = (v: string | undefined, what: string) => v ?? (console.log(`missing ${what}\n\n${HELP}`), process.exit(2));

	switch (o.help ? 'help' : cmd) {
		case 'server':
			return server({ worker: o.worker });
		case 'validate':
			return void validate();
		case 'sync':
			return sync();
		case 'release':
			return release(need(rest[0], '<pool>'));
		case 'plan':
			return void plan(need(rest[0], '<experiment>'));
		case 'import':
			return void (await importOutputs(need(rest[0], '<experiment>')));
		case 'brief': {
			if (rest[0] !== 'generate') return console.log(HELP);
			const model = need(o.model, '--model <system>');
			let briefs = rest.slice(1);
			if (o.all) briefs = missingBriefs(need(o.experiment, '--experiment (with --all)'), model);
			if (o.limit) briefs = briefs.slice(0, Number(o.limit));
			if (!briefs.length) return console.log(o.all ? 'nothing to generate' : `missing <brief>\n\n${HELP}`);
			return generate(briefs, model, { experiment: o.experiment, take: o.take ? Number(o.take) : undefined, dryRun: o['dry-run'], import: o.import });
		}
		case 'systems':
			if (rest[0] === 'tools') return listTools(need(rest[1], '<system>'));
			if (rest[0] === 'call') return callTool(need(rest[1], '<system>'), need(rest[2], '<tool>'), rest[3]);
			if (rest[0] === 'login') return login(need(rest[1], '<system>'));
			if (rest[0] === 'logout') return logoutSystem(need(rest[1], '<system>'));
			return console.log(HELP);
		case 'ratings':
			return rest[0] ? void (await compute(rest[0])) : computeAll();
		case 'worker':
			return worker();
		case 'admin':
			return admin(rest[0], !!o.revoke);
		case 'login-link':
			return loginLink(need(rest[0], '<username>'));
		case 'deploy':
			return deploy();
		default:
			console.log(HELP);
	}
}

try {
	await main(Bun.argv.slice(2));
} catch (e) {
	if (e instanceof CliError) {
		console.error(`error: ${e.message}`);
		process.exitCode = 1;
	} else throw e;
} finally {
	await closeDb();
}

/** Grant or revoke the admin flag. Only possible from here, never from the web. */
async function admin(username: string | undefined, revoke: boolean) {
	const sql = db();
	if (!username) {
		const rows = await sql`SELECT username FROM users WHERE is_admin ORDER BY username`;
		console.log(rows.length ? rows.map((r) => r.username).join('\n') : 'no admins yet: mib admin <username>');
		return;
	}
	const rows = await sql`UPDATE users SET is_admin = ${!revoke} WHERE lower(username) = lower(${username}) RETURNING username`;
	if (!rows.length) fail(`no user ${username}`);
	console.log(`${rows[0].username} ${revoke ? 'is no longer an admin' : 'is an admin: the battle log is at /admin'}`);
}

/** A one-time sign-in link: passkeys belong to one domain, so this is how an
 * account reaches a new domain (or a listener who lost every passkey gets back). */
async function loginLink(username: string) {
	const token = randomBytes(32).toString('base64url');
	const hash = createHash('sha256').update(token).digest();
	const rows = await db()`INSERT INTO login_links (token_hash, user_id, expires_at)
		SELECT ${hash}, id, now() + interval '30 minutes' FROM users WHERE lower(username) = lower(${username}) AND kind = 'person'
		RETURNING user_id`;
	if (!rows.length) fail(`no listener ${username} (AI judges sign in with API keys)`);
	const base = (process.env.MIB_PUBLIC_URL || 'http://localhost:5173').replace(/\/$/, '');
	console.log(`One-time sign-in link for ${username}, valid 30 minutes:\n${base}/api/auth/link/${token}`);
}
