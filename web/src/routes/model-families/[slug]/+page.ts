import { error } from '@sveltejs/kit';
import {
	api,
	seriesSlug,
	type CapabilityRegistry,
	type CatalogEntry,
	type FamilyPlacement,
	type Model,
	type ModelProfile
} from '#lib/api.ts';

export interface Member {
	entry: CatalogEntry;
	model: Model;
	families: FamilyPlacement[];
	profile: ModelProfile;
}

// A model family (Suno v6, Stable Audio…): every catalog entry tagged with its
// name, each with its full profile, so the page can compare them.
export async function load({ fetch, params, parent }) {
	const { families: allFamilies } = await parent();
	const [catalog, registry] = await Promise.all([
		api<{ entries: CatalogEntry[] }>('/catalog', {}, fetch).then((c) => c.entries),
		api<CapabilityRegistry>('/capabilities', {}, fetch).catch(() => ({ groups: [], features: [], specs: [] }) as CapabilityRegistry)
	]);
	const entries = catalog.filter((e) => e.meta.series && seriesSlug(e.meta.series) === params.slug);
	if (!entries.length) error(404, 'No such model family');
	const name = entries[0].meta.series!;
	const members = (
		await Promise.all(
			entries.map((entry) =>
				api<Omit<Member, 'entry'>>(`/models/${entry.id}`, {}, fetch)
					.then((r) => ({ entry, model: r.model, families: r.families, profile: r.profile }))
					.catch(() => null)
			)
		)
	).filter((m): m is Member => !!m);
	return { name, members, catalog, registry, allFamilies };
}
