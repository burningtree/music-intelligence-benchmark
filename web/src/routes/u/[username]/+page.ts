import { error } from '@sveltejs/kit';
import { api, ApiError, type Me, type TasteBoard } from '#lib/api.ts';

export async function load({ fetch, params }) {
	const name = encodeURIComponent(params.username);
	try {
		const [user, taste] = await Promise.all([api<Me>(`/users/${name}`, {}, fetch), api<TasteBoard[]>(`/users/${name}/taste`, {}, fetch)]);
		return { user, taste };
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) error(404, 'No such listener');
		throw e;
	}
}
