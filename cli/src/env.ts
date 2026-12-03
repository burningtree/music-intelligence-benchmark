// Paths and settings shared by every command.
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import postgres from 'postgres';

/** The repository root: the directory that holds benchmark/ and packages/schemas/. */
export function repoRoot(): string {
	if (process.env.MIB_ROOT) return process.env.MIB_ROOT;
	for (const start of [process.cwd(), import.meta.dir]) {
		let dir = resolve(start);
		while (true) {
			if (existsSync(join(dir, 'benchmark')) && existsSync(join(dir, 'packages', 'schemas'))) return dir;
			const up = dirname(dir);
			if (up === dir) break;
			dir = up;
		}
	}
	fail('Could not find the repository root (set MIB_ROOT).');
}

export const mediaDir = () => process.env.MEDIA_DIR || join(repoRoot(), '.data', 'media');
export const databaseUrl = () => process.env.DATABASE_URL || 'postgres://mib@localhost:54329/mib?sslmode=disable';

let client: postgres.Sql | undefined;

/** One shared connection pool; call closeDb() before a short command exits. */
export function db(): postgres.Sql {
	client ??= postgres(databaseUrl(), { onnotice: () => {}, max: 4 });
	return client;
}

export async function closeDb() {
	await client?.end({ timeout: 5 });
	client = undefined;
}

export class CliError extends Error {}

export function fail(message: string): never {
	throw new CliError(message);
}

export const rel = (path: string) => path.replace(repoRoot() + '/', '');
