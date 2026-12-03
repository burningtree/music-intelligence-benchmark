import { error } from '@sveltejs/kit';
import { api, ApiError, type FamilyPlacement, type Model, type Vendor } from '#lib/api.ts';

export async function load({ fetch, params }) {
	try {
		return await api<{ vendor: Vendor; models: Model[]; families: FamilyPlacement[] }>(`/vendors/${params.id}`, {}, fetch);
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) error(404, 'No such vendor');
		throw e;
	}
}
