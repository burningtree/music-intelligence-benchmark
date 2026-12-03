import { error } from '@sveltejs/kit';
import { api, ApiError, type Me } from '#lib/api.ts';

export async function load({ fetch, params }) {
	try {
		return { user: await api<Me>(`/users/${encodeURIComponent(params.username)}`, {}, fetch) };
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) error(404, 'No such listener');
		throw e;
	}
}
