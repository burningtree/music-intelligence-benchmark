<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { page } from '$app/state';
	import MakerLogo from '#lib/components/MakerLogo.svelte';
	import WeightsBadge from '#lib/components/WeightsBadge.svelte';
	import { FIXED_LENGTH, variantAnchor, type System } from '#lib/api.ts';

	let { data } = $props();
	const m = $derived(data.model);
	const meta = $derived(m.meta as Record<string, any>);
	const many = $derived(m.variants.length > 1);
	const label = (s: System) => s.variant ?? 'Default';
	const byId = $derived(Object.fromEntries(m.variants.map((s) => [s.id, s])));
	const sm = (s: System) => s.meta as Record<string, any>;
	const fixedLength = $derived(m.variants.length > 0 && m.variants.every((s) => sm(s).duration === 'requested'));
	const rating = (v: number | null | undefined) => (v != null ? Math.round(v) : '–');
	const KIND: Record<string, string> = { model: 'Model', app: 'App', plugin: 'Plugin', library: 'Library' };
	const STATUS: Record<string, string> = { announced: 'Announced', research: 'Research only', discontinued: 'Discontinued' };
	/** What it does: the families it covers, linked to the catalog. */
	const does = $derived(((meta.capabilities ?? []) as string[]).map((c) => data.allFamilies.find((f) => f.code === c)).filter((f) => !!f));
	const status = $derived((meta.status as string | undefined) ?? (m.weights === 'announced' ? 'announced' : 'available'));

	const ld = $derived([
		{
			'@context': 'https://schema.org',
			'@type': 'SoftwareApplication',
			name: m.name,
			applicationCategory: 'MultimediaApplication',
			...(meta.description ? { description: meta.description } : {}),
			url: page.url.origin + page.url.pathname,
			...(meta.url ? { sameAs: meta.url } : {}),
			author: { '@type': 'Organization', name: data.vendor.name, url: page.url.origin + `/vendors/${data.vendor.id}` }
		},
		{
			'@context': 'https://schema.org',
			'@type': 'BreadcrumbList',
			itemListElement: [
				{ '@type': 'ListItem', position: 1, name: 'Catalog', item: page.url.origin + '/catalog' },
				{ '@type': 'ListItem', position: 2, name: data.vendor.name, item: page.url.origin + `/vendors/${data.vendor.id}` },
				{ '@type': 'ListItem', position: 3, name: m.name, item: page.url.origin + page.url.pathname }
			]
		}
	]);
</script>

<Seo
	title="{m.name} by {data.vendor.name}"
	description={meta.description ?? `${m.name}, a music AI ${(KIND[meta.kind ?? 'model'] ?? 'model').toLowerCase()} by ${data.vendor.name}: what it does, its versions and its blind benchmark ratings.`}
	jsonld={ld}
/>

<div class="wrap page">
	<p class="eyebrow">{KIND[meta.kind ?? 'model'] ?? 'Model'} · <a href="/vendors/{data.vendor.id}">{data.vendor.name}</a></p>
	<div class="titled">
		<MakerLogo logo={meta.logo ?? data.vendor.meta.logo} name={data.vendor.name} size={52} />
		<h1>{m.name}</h1>
	</div>
	<div class="badges">
		<WeightsBadge weights={m.weights} />
		{#if STATUS[status]}<span class="badge">{STATUS[status]}</span>{/if}
		{#if fixedLength}<span class="badge" title={FIXED_LENGTH}>Fixed length</span>{/if}
	</div>
	{#if meta.description}<p class="lede">{meta.description}</p>{/if}

	<dl class="facts card">
		<dt>Vendor</dt><dd><a href="/vendors/{data.vendor.id}">{data.vendor.name}</a></dd>
		{#if does.length}
			<dt>What it does</dt>
			<dd>{#each does as f, i (f!.code)}{i ? ', ' : ''}<a href="/catalog?type={f!.slug}">{f!.title}</a>{/each}</dd>
		{/if}
		{#if meta.series}
			<dt>Model family</dt>
			<dd>
				<a href="/catalog?series={encodeURIComponent(meta.series)}">{meta.series}</a>{#if data.siblings.length}<span class="muted"
						>{' · also '}{#each data.siblings as e, i (e.id)}{i ? ', ' : ''}<a href="/models/{e.id}">{e.name}</a>{/each}</span
					>{/if}
			</dd>
		{/if}
		{#if meta.expected}<dt>Expected</dt><dd>{meta.expected.replace(/^(\d{4})-(Q\d|H\d)$/, '$2 $1')}</dd>{/if}
		{#if meta.licence}<dt>Licence</dt><dd>{meta.licence}</dd>{/if}
		{#if meta.url}<dt>Website</dt><dd><a href={meta.url} rel="external noopener">{meta.url}</a></dd>{/if}
		{#each meta.links ?? [] as l (l.url)}
			<dt>{l.label}</dt><dd><a href={l.url} rel="external noopener">{l.url}</a></dd>
		{/each}
	</dl>

	{#if m.variants.length === 0}
		<p class="muted unbenched">
			Listed in the <a href="/catalog">catalog</a>; MIB has not benchmarked it yet.
		</p>
	{:else}
	<h2>Results</h2>
	{#if data.families.length === 0 && data.placements.length === 0}
		<p class="muted">No ratings yet.</p>
	{:else}
		{#if data.families.length}
			<div class="table-wrap">
				<table>
					<thead>
						<tr><th>Benchmark</th>{#if many}<th>Variant</th>{/if}<th class="num">Rank</th><th class="num">Rating</th><th class="num">Battles</th></tr>
					</thead>
					<tbody>
						{#each data.families as p (p.code + p.system)}
							<tr>
								<td><a href="/benchmarks/{p.slug}#leaderboard"><span class="mono">{p.code}</span> {p.title}</a></td>
								{#if many}<td><a href="#{variantAnchor(p.system)}">{label(byId[p.system])}</a></td>{/if}
								<td class="num mono">{p.row.rank ?? '–'}</td>
								<td class="num mono">{rating(p.row.rating)}</td>
								<td class="num mono">{p.row.battles}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
		{#if data.placements.length}
			<h3>By task</h3>
			<div class="table-wrap">
				<table>
					<thead>
						<tr><th>Task</th>{#if many}<th>Variant</th>{/if}<th class="num">Rank</th><th class="num">Rating</th><th class="num">Battles</th></tr>
					</thead>
					<tbody>
						{#each data.placements as p (p.experiment + p.system)}
							<tr>
								<td><a href="/benchmarks/{p.familySlug}#{p.experiment}">{p.task}</a></td>
								{#if many}<td><a href="#{variantAnchor(p.system)}">{label(byId[p.system])}</a></td>{/if}
								<td class="num mono">{p.row.rank ?? '–'}</td>
								<td class="num mono">{rating(p.row.rating)}</td>
								<td class="num mono">{p.row.battles}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	{/if}

	<h2>{many ? `Variants (${m.variants.length})` : 'How MIB runs it'}</h2>
	{#if many}<p class="muted intro">Each variant is rated on its own: a different precision or setup can change the music.</p>{/if}
	<div class="variants">
		{#each m.variants as s (s.id)}
			<section class="variant card" id={variantAnchor(s.id)}>
				<div class="vhead">
					{#if many}<h3>{label(s)}</h3>{/if}
					<div class="badges">
						{#if s.weights !== m.weights}<WeightsBadge weights={s.weights} />{/if}
						{#if sm(s).verified === false}<span class="badge">Not yet verified</span>{/if}
						{#if sm(s).duration === 'requested' && !fixedLength}<span class="badge" title={FIXED_LENGTH}>Fixed length</span>{/if}
					</div>
				</div>
				{#if sm(s).description}<p class="how">{sm(s).description}</p>{/if}
				<dl class="facts small">
					{#if sm(s).access}<dt>Access</dt><dd>{sm(s).access}</dd>{/if}
					{#if sm(s).url && sm(s).url !== meta.url}<dt>Link</dt><dd><a href={sm(s).url} rel="external noopener">{sm(s).url}</a></dd>{/if}
					<dt>Song length</dt>
					<dd>{sm(s).duration === 'requested' ? 'Told each task’s requested length and trimmed to it' : 'Chooses its own length and ending'}</dd>
					{#if sm(s).licence && sm(s).licence !== meta.licence}<dt>Licence</dt><dd>{sm(s).licence}</dd>{/if}
					<dt>Registry id</dt><dd class="mono">{s.id}</dd>
				</dl>
			</section>
		{/each}
	</div>
	{/if}
</div>

<style>
	.titled {
		display: flex;
		align-items: center;
		gap: 16px;
	}
	.titled h1 {
		margin: 0;
	}
	.unbenched {
		margin-top: 28px;
	}
	.page {
		padding-top: 40px;
		max-width: 820px;
	}
	.eyebrow a {
		color: inherit;
	}
	.badges {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin-bottom: 14px;
	}
	.facts {
		display: grid;
		grid-template-columns: 140px 1fr;
		gap: 8px 16px;
		margin: 18px 0;
	}
	.facts.small {
		margin: 12px 0 0;
		font-size: 0.92rem;
	}
	dt {
		color: var(--muted);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.muted {
		color: var(--muted);
	}
	.intro {
		margin-top: -6px;
	}
	h3 {
		margin-top: 28px;
	}
	.variants {
		display: grid;
		gap: 14px;
		margin-top: 14px;
	}
	.variant {
		scroll-margin-top: 90px;
	}
	.variant:target {
		border-color: var(--signal);
	}
	.vhead {
		display: flex;
		align-items: baseline;
		gap: 12px;
		flex-wrap: wrap;
	}
	.vhead h3 {
		margin: 0;
	}
	.vhead .badges {
		margin: 0;
	}
	.how {
		color: var(--ink-2);
		margin: 10px 0 0;
	}
</style>
