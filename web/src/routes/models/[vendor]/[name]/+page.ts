import { error } from '@sveltejs/kit';
import {
	api,
	ApiError,
	type CapabilityRegistry,
	type CatalogEntry,
	type FamilyPlacement,
	type Model,
	type ModelProfile,
	type Placement,
	type Vendor
} from '#lib/api.ts';

const NO_REGISTRY: CapabilityRegistry = { groups: [], features: [], specs: [] };

export async function load({ fetch, params, parent }) {
	// The layout's families list, under its own name: this page's `families` are placements.
	const { families: allFamilies } = await parent();
	try {
		const [res, registry, catalog] = await Promise.all([
			api<{ model: Model; vendor: Vendor; placements: Placement[]; families: FamilyPlacement[]; profile: ModelProfile }>(
				`/models/${params.vendor}/${params.name}`,
				{},
				fetch
			),
			api<CapabilityRegistry>('/capabilities', {}, fetch).catch(() => NO_REGISTRY),
			api<{ entries: CatalogEntry[] }>('/catalog', {}, fetch)
				.then((c) => c.entries)
				.catch(() => [] as CatalogEntry[])
		]);
		// The other members of its model family, if it has one.
		const series = (res.model.meta as { series?: string }).series;
		const siblings = series ? catalog.filter((e) => e.meta.series === series && e.id !== res.model.id) : [];
		return { ...res, allFamilies, siblings, registry, catalog };
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) error(404, 'No such model');
		throw e;
	}
}
