import { redirect } from '@sveltejs/kit';
import { api, type Achievement, type XpInfo } from '#lib/api.ts';

export interface XpEntry {
	at: string;
	kind: string;
	battle?: string;
	title?: string;
	base: number;
	bonus: number;
}

export interface AchievementStatus extends Achievement {
	earnedAt: string | null;
	have?: number;
	need?: number;
}

export interface MyXp {
	xp: XpInfo;
	votes: number;
	week: number;
	rank?: number;
	kind: string;
	entries: XpEntry[];
	achievements: AchievementStatus[];
	levels: { level: number; title: string; xp: number }[];
}

export async function load({ fetch, parent, depends }) {
	depends('app:me');
	const { me } = await parent();
	if (!me) redirect(303, '/signin?next=/xp');
	return { mine: await api<MyXp>('/me/xp', {}, fetch) };
}
