import { error } from '@sveltejs/kit';
import { api, ApiError, type CatalogEntry, type FamilyPlacement, type Model, type Placement, type Vendor } from '#lib/api.ts';

export async function load({ fetch, params, parent }) {
	// The layout's families list, under its own name: this page's `families` are placements.
	const { families: allFamilies } = await parent();
	try {
		const res = await api<{ model: Model; vendor: Vendor; placements: Placement[]; families: FamilyPlacement[] }>(
			`/models/${params.vendor}/${params.name}`,
			{},
			fetch
		);
		// The other members of its model family, if it has one.
		const series = (res.model.meta as { series?: string }).series;
		const siblings = series
			? (await api<{ entries: CatalogEntry[] }>('/catalog', {}, fetch).catch(() => ({ entries: [] }))).entries.filter(
					(e) => e.meta.series === series && e.id !== res.model.id
				)
			: [];
		return { ...res, allFamilies, siblings };
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) error(404, 'No such model');
		throw e;
	}
}
