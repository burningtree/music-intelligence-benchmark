import { error } from '@sveltejs/kit';
import { api, ApiError, type AdminBattle } from '#lib/api.ts';

export async function load({ fetch, params }) {
	try {
		return { battle: await api<AdminBattle>(`/admin/battles/${params.id}`, {}, fetch) };
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) error(404, 'No such battle');
		throw e;
	}
}
