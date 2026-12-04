import { api, type CatalogEntry, type Experiment } from '#lib/api.ts';

export async function load({ fetch }) {
	const [experiments, github, catalog] = await Promise.all([
		api<{ experiment: Experiment; family?: { code: string; slug: string; title: string } }[]>('/experiments', {}, fetch),
		// The star count is a nicety: the page never waits on GitHub failing.
		api<{ url: string; stars: number | null }>('/github', {}, fetch).catch(() => null),
		// The hero's leading model families; the page works without them.
		api<{ entries: CatalogEntry[] }>('/catalog', {}, fetch).then((c) => c.entries).catch(() => [] as CatalogEntry[])
	]);
	return { experiments, github, catalog };
}
