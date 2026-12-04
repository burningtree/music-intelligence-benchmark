import { api, type Experiment } from '#lib/api.ts';

export async function load({ fetch }) {
	const [experiments, github] = await Promise.all([
		api<{ experiment: Experiment; family?: { code: string; slug: string; title: string } }[]>('/experiments', {}, fetch),
		// The star count is a nicety: the page never waits on GitHub failing.
		api<{ url: string; stars: number | null }>('/github', {}, fetch).catch(() => null)
	]);
	return { experiments, github };
}
