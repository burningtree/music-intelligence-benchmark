import { error } from '@sveltejs/kit';
import { api, ApiError, type AdminTake } from '#lib/api.ts';

export async function load({ fetch, params }) {
	const q = new URLSearchParams({ experiment: params.experiment, brief: params.id, system: params.system, take: params.take });
	try {
		return await api<AdminTake>(`/admin/take?${q}`, {}, fetch);
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) error(404, e.message);
		throw e;
	}
}
