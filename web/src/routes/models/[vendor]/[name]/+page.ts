import { error } from '@sveltejs/kit';
import { api, ApiError, type FamilyPlacement, type Model, type Placement, type Vendor } from '#lib/api.ts';

export async function load({ fetch, params, parent }) {
	// The layout's families list, under its own name: this page's `families` are placements.
	const { families: allFamilies } = await parent();
	try {
		const res = await api<{ model: Model; vendor: Vendor; placements: Placement[]; families: FamilyPlacement[] }>(
			`/models/${params.vendor}/${params.name}`,
			{},
			fetch
		);
		return { ...res, allFamilies };
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) error(404, 'No such model');
		throw e;
	}
}
