import { error, redirect } from '@sveltejs/kit';
import { api, type AdminBattleLog } from '#lib/api.ts';

export async function load({ fetch, parent, url }) {
	const { me } = await parent();
	if (!me) redirect(303, `/signin?next=${encodeURIComponent(url.pathname + url.search)}`);
	if (!me.admin) error(403, 'Only editors can open the admin pages.');
	const q = new URLSearchParams();
	for (const k of ['experiment', 'state', 'before']) {
		const v = url.searchParams.get(k);
		if (v) q.set(k, v);
	}
	return { log: await api<AdminBattleLog>(`/admin/battles?${q}`, {}, fetch) };
}
