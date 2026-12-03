import { error } from '@sveltejs/kit';
import { api, ApiError, type FamilyPlacement, type Model, type Placement, type Vendor } from '#lib/api.ts';

export async function load({ fetch, params }) {
	try {
		return await api<{ model: Model; vendor: Vendor; placements: Placement[]; families: FamilyPlacement[] }>(
			`/models/${params.vendor}/${params.name}`,
			{},
			fetch
		);
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) error(404, 'No such model');
		throw e;
	}
}
