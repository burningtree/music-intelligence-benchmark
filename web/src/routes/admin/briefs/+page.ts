import { api, type BriefExperiment, type BriefPool, type BriefSummary, type BriefTask } from '#lib/api.ts';

export async function load({ fetch }) {
	return await api<{ tasks: BriefTask[]; pools: BriefPool[]; experiments: BriefExperiment[]; briefs: BriefSummary[] }>('/briefs', {}, fetch);
}
