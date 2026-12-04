import { api, type Family, type FamilyBoard } from '#lib/api.ts';

export async function load({ fetch }) {
	return { boards: await api<{ family: Family; board: FamilyBoard | null }[]>('/leaderboards', {}, fetch) };
}
