import { api, type HistoryItem, type TasteBoard } from '#lib/api.ts';

export async function load({ fetch, parent, url }) {
	const { me } = await parent();
	if (!me) return { history: null, taste: [] as TasteBoard[] };
	const before = url.searchParams.get('before');
	const [history, taste] = await Promise.all([
		api<{ battles: HistoryItem[]; next: string | null }>(`/me/battles${before ? `?before=${encodeURIComponent(before)}` : ''}`, {}, fetch),
		api<TasteBoard[]>('/me/taste', {}, fetch)
	]);
	return { history, taste };
}
