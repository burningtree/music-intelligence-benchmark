// What produced a file: mib version, repository commit and runtime. Stored in
// every generation record so a take can be traced back later.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot } from './env.ts';

let cached: Record<string, unknown> | undefined;

export async function provenance() {
	if (cached) return cached;
	const git = async (...args: string[]) => {
		try {
			const p = Bun.spawn(['git', ...args], { cwd: repoRoot(), stdout: 'pipe', stderr: 'ignore' });
			return (await new Response(p.stdout).text()).trim() || null;
		} catch {
			return null;
		}
	};
	const pkg = JSON.parse(readFileSync(join(import.meta.dir, '..', 'package.json'), 'utf8'));
	cached = {
		tool: {
			name: 'mib',
			package: pkg.name,
			commit: await git('rev-parse', 'HEAD'),
			dirty: ((await git('status', '--porcelain')) ?? '').length > 0,
			runtime: `bun ${Bun.version}`,
			platform: `${process.platform}-${process.arch}`
		}
	};
	return cached;
}
