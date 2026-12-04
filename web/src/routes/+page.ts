import { api, type Experiment } from '#lib/api.ts';

export async function load({ fetch }) {
	const experiments = await api<{ experiment: Experiment; family?: { code: string; slug: string; title: string } }[]>('/experiments', {}, fetch);
	return { experiments };
}
