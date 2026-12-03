import { error } from '@sveltejs/kit';
import { api, ApiError, type BriefDetail } from '#lib/api.ts';

export async function load({ fetch, params }) {
	try {
		return await api<BriefDetail>(`/briefs/${params.id}`, {}, fetch);
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) error(404, 'No such brief');
		throw e;
	}
}
