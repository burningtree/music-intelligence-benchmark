import { api, type Experiment, type Family, type FamilyBoard } from '#lib/api.ts';

export async function load({ fetch }) {
	const [experiments, boards] = await Promise.all([
		api<{ experiment: Experiment; family?: { code: string; slug: string; title: string } }[]>('/experiments', {}, fetch),
		api<{ family: Family; board: FamilyBoard | null }[]>('/leaderboards', {}, fetch)
	]);
	return { experiments, boards };
}
