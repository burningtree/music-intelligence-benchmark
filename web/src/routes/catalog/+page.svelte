<script lang="ts">
	// The catalog: models, apps, plugins and libraries, chosen by what they do
	// (the benchmark's families), then narrowed by kind, status and weights.
	// The choice lives in the address, so a view can be shared.
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { AREA_LABEL, type Area, type CatalogEntry, type CatalogKind, type CatalogStatus, type Family } from '#lib/api.ts';
	import WeightsBadge from '#lib/components/WeightsBadge.svelte';

	let { data } = $props();

	const families = $derived<Family[]>(data.families);
	const byCode = $derived(new Map(families.map((f) => [f.code, f])));

	const KINDS: Record<CatalogKind, string> = { model: 'Model', app: 'App', plugin: 'Plugin', library: 'Library' };
	const STATUS: Record<CatalogStatus, string> = {
		available: 'Available',
		announced: 'Announced',
		research: 'Research only',
		discontinued: 'Discontinued'
	};
	const WEIGHTS = { open: 'Open weights', closed: 'Closed' } as const;

	const q = $derived(page.url.searchParams);
	const type = $derived(families.find((f) => f.slug === q.get('type')) ?? null);
	const kind = $derived(q.get('kind') as CatalogKind | null);
	const status = $derived(q.get('status') as CatalogStatus | null);
	const weights = $derived(q.get('weights') as 'open' | 'closed' | null);
	/** A model family (Suno v6, YuE2…), chosen from an entry's family tag. */
	const series = $derived(q.get('series'));

	function set(key: string, value: string | null) {
		const u = new URL(page.url.href);
		if (value === null || u.searchParams.get(key) === value) u.searchParams.delete(key);
		else u.searchParams.set(key, value);
		goto(u, { replace: true, reset: false });
	}

	const inType = $derived(
		data.entries.filter((e) => (!type || e.capabilities.includes(type.code)) && (!series || e.meta.series === series))
	);
	const passes = (e: CatalogEntry, skip?: string) =>
		(skip === 'kind' || !kind || e.kind === kind) &&
		(skip === 'status' || !status || e.status === status) &&
		(skip === 'weights' || !weights || e.weights === weights);
	const shown = $derived(inType.filter((e) => passes(e)));
	/** How many each chip would show, given the other filters. */
	const count = (key: 'kind' | 'status' | 'weights', value: string) =>
		inType.filter((e) => passes(e, key) && e[key] === value).length;
	const perType = (code: string) => data.entries.filter((e) => e.capabilities.includes(code)).length;
	const filtered = $derived(!!(kind || status || weights || series));

	const AREAS: Area[] = ['create', 'manipulate', 'understand', 'interact'];
	const inArea = (a: Area) => families.filter((f) => f.area === a);
	const upcoming = $derived(shown.filter((e) => e.status === 'announced'));
	const rest = $derived(shown.filter((e) => e.status !== 'announced'));
	const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	/** "2026-Q4" → "Q4 2026", "2027-03" → "Mar 2027", "2027" → "2027". */
	const expected = (x?: string) => {
		if (!x) return null;
		const [y, p] = x.split('-');
		if (!p) return y;
		return /^\d+$/.test(p) ? `${MONTHS[+p - 1]} ${y}` : `${p} ${y}`;
	};
	const year = (d?: string) => (d ? new Date(d + 'T00:00:00Z').toLocaleDateString('en', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : null);
</script>

<svelte:head><title>{type ? `${type.title} · ` : ''}Catalog · MIB</title></svelte:head>

<div class="wrap page">
	<p class="eyebrow">Catalog</p>
	<h1>What's out there</h1>
	<p class="lede">Explore existing and upcoming models, tools and technologies across music and audio intelligence.</p>

	<nav class="types" aria-label="What it does">
		<button class="all" class:on={!type} aria-pressed={!type} onclick={() => set('type', null)}>
			<span class="t">Everything</span><span class="n mono">{data.entries.length}</span>
		</button>
		<div class="areas">
			{#each AREAS as a (a)}
				<div class="area tone-{a}">
					<p class="area-name mono">{AREA_LABEL[a]}</p>
					{#each inArea(a) as f (f.code)}
						{@const n = perType(f.code)}
						<button class="type" class:on={type?.code === f.code} class:empty={!n} aria-pressed={type?.code === f.code} onclick={() => set('type', f.slug)}>
							<span class="code mono">{f.code}</span><span class="t">{f.title}</span><span class="n mono">{n}</span>
						</button>
					{/each}
				</div>
			{/each}
		</div>
	</nav>

	{#if type}
		<p class="summary">{type.summary}</p>
	{/if}

	<div class="filters" aria-label="Filters">
		{#if series}
			<button class="chip on fam" onclick={() => set('series', null)} aria-label="Stop showing only the {series} family">{series} family <span aria-hidden="true">×</span></button>
		{/if}
		<div class="group" role="group" aria-label="Kind">
			{#each Object.entries(KINDS) as [k, label] (k)}
				{@const n = count('kind', k)}
				<button class="chip" class:on={kind === k} aria-pressed={kind === k} disabled={!n && kind !== k} onclick={() => set('kind', k)}>{label} <span class="mono">{n}</span></button>
			{/each}
		</div>
		<div class="group" role="group" aria-label="Status">
			{#each Object.entries(STATUS) as [k, label] (k)}
				{@const n = count('status', k)}
				<button class="chip" class:on={status === k} aria-pressed={status === k} disabled={!n && status !== k} onclick={() => set('status', k)}>{label} <span class="mono">{n}</span></button>
			{/each}
		</div>
		<div class="group" role="group" aria-label="Weights">
			{#each Object.entries(WEIGHTS) as [k, label] (k)}
				{@const n = count('weights', k)}
				<button class="chip" class:on={weights === k} aria-pressed={weights === k} disabled={!n && weights !== k} onclick={() => set('weights', k)}>{label} <span class="mono">{n}</span></button>
			{/each}
		</div>
		{#if filtered}
			<button
				class="link"
				onclick={() => {
					const u = new URL(page.url.href);
					for (const k of ['kind', 'status', 'weights', 'series']) u.searchParams.delete(k);
					goto(u, { replace: true, reset: false });
				}}>Clear filters</button
			>
		{/if}
	</div>

	{#if shown.length}
		<div class="table-wrap">
			<table class="entries">
				<thead>
					<tr><th>Name</th><th class="c-caps">What it does</th><th class="c-kind">Kind</th><th>Weights</th><th>Date</th><th class="c-links"><span class="sr">Links</span></th></tr>
				</thead>
				{#each [{ label: 'Upcoming', rows: upcoming }, { label: upcoming.length ? 'Out now' : '', rows: rest }] as g (g.label)}
					{#if g.rows.length}
						<tbody>
							{#if g.label}<tr class="group"><th colspan="6" scope="colgroup">{g.label} <span class="mono">{g.rows.length}</span></th></tr>{/if}
							{#each g.rows as e (e.id)}
								<tr class:dim={e.status === 'discontinued'}>
									<td class="name">
										<a class="nm" href="/models/{e.id}">{e.name}</a>
										<span class="by">by <a href="/vendors/{e.vendor}">{e.vendorName}</a></span>
										{#if e.meta.series}<button class="series" class:here={series === e.meta.series} onclick={() => set('series', e.meta.series!)} title="Show the {e.meta.series} family">{e.meta.series} family</button>{/if}
										{#if e.meta.description}<span class="desc">{e.meta.description}</span>{/if}
									</td>
									<td class="c-caps">
										<span class="caps">
											{#each e.capabilities as c (c)}
												{@const f = byCode.get(c)}
												{#if f}<button class="cap tone-{f.area}" class:here={type?.code === c} onclick={() => set('type', f.slug)}>{f.title}</button>{/if}
											{/each}
										</span>
									</td>
									<td class="c-kind muted">{KINDS[e.kind] ?? e.kind}</td>
									<td>
										{#if e.weights === 'announced'}<span class="muted">Not out yet</span>{:else}<WeightsBadge weights={e.weights} />{/if}
									</td>
									<td class="date mono">
										{#if e.status === 'announced'}
											<span class="exp">{expected(e.meta.expected) ?? 'TBA'}</span><span class="note">expected</span>
										{:else}
											{year(e.meta.released) ?? '–'}
											{#if e.status !== 'available'}<span class="note st-{e.status}">{STATUS[e.status] ?? e.status}</span>{/if}
										{/if}
									</td>
									<td class="c-links">
										{#each e.benchmarked as c (c)}
											{@const f = byCode.get(c)}
											{#if f}<a class="bench" href="/benchmarks/{f.slug}" title="Benchmarked in {f.title}">Ranked →</a>{/if}
										{/each}
										{#if e.meta.url}<a class="ext" href={e.meta.url} rel="external noopener" target="_blank">Website ↗</a>{/if}
									</td>
								</tr>
							{/each}
						</tbody>
					{/if}
				{/each}
			</table>
		</div>
	{:else}
		<div class="card none">
			<p>
				{#if filtered}Nothing matches these filters{type ? ` in ${type.title}` : ''}.{:else}Nothing listed in {type?.title ?? 'the catalog'}
					yet.{/if}
			</p>
			<p class="muted small">
				Know something that belongs here? <a href="https://github.com/burningtree/music-intelligence-benchmark/issues/new" rel="external">Suggest it on GitHub</a>.
			</p>
		</div>
	{/if}
</div>

<style>
	.page {
		padding-top: 40px;
	}
	.types {
		margin-top: 28px;
		display: grid;
		gap: 10px;
	}
	.all,
	.type {
		display: flex;
		align-items: center;
		gap: 10px;
		font: inherit;
		text-align: left;
		background: none;
		color: var(--ink);
		cursor: pointer;
	}
	.all {
		justify-self: start;
		padding: 7px 16px;
		border: 1px solid var(--line);
		border-radius: 999px;
		font-weight: 500;
	}
	.all.on {
		border-color: var(--ink);
		background: var(--ink);
		color: var(--bg);
	}
	.all.on .n {
		color: inherit;
		opacity: 0.7;
	}
	.areas {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 12px;
	}
	.area {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 12px 10px 10px;
		border-radius: 16px;
		border: 1px solid var(--line);
		background:
			linear-gradient(180deg, color-mix(in srgb, var(--c) 12%, transparent), transparent 70%),
			var(--surface);
		border-top: 3px solid var(--c);
	}
	.area-name {
		margin: 0 6px 6px;
		font-size: 0.7rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--c);
		font-weight: 600;
	}
	.type {
		padding: 7px 8px;
		border: 0;
		border-radius: 10px;
		transition: background 0.15s;
	}
	.type:hover {
		background: color-mix(in srgb, var(--c) 12%, transparent);
	}
	.type.on {
		background: var(--c);
		color: #fff;
	}
	.type .code {
		flex-shrink: 0;
		width: 30px;
		font-size: 0.72rem;
		color: var(--c);
	}
	.type.on .code,
	.type.on .n {
		color: inherit;
		opacity: 0.85;
	}
	.type .t {
		flex: 1;
		font-size: 0.92rem;
		font-weight: 500;
		line-height: 1.25;
	}
	.type.empty:not(.on) .t {
		color: var(--muted);
		font-weight: 400;
	}
	.n {
		color: var(--muted);
		font-size: 0.78rem;
	}
	.summary {
		margin: 18px 0 0;
		color: var(--ink-2);
		max-width: 75ch;
	}
	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 18px;
		align-items: center;
		margin: 22px 0 18px;
		padding-top: 18px;
		border-top: 1px solid var(--line);
	}
	.group {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}
	.chip {
		font: inherit;
		font-size: 0.85rem;
		padding: 5px 11px;
		border-radius: 999px;
		border: 1px solid var(--line);
		background: none;
		color: var(--ink);
		cursor: pointer;
	}
	.chip .mono {
		color: var(--muted);
		font-size: 0.75rem;
		margin-left: 3px;
	}
	.chip.on {
		border-color: var(--signal);
		background: color-mix(in srgb, var(--signal) 14%, transparent);
	}
	.chip:disabled {
		opacity: 0.4;
		cursor: default;
	}
	.link {
		font: inherit;
		font-size: 0.85rem;
		background: none;
		border: 0;
		padding: 0;
		color: var(--ink-2);
		text-decoration: underline;
		cursor: pointer;
	}
	.table-wrap {
		overflow-x: auto;
	}
	.entries {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.92rem;
	}
	thead th {
		text-align: left;
		font-family: var(--font-mono);
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
		padding: 0 12px 10px;
		border-bottom: 1px solid var(--line);
		white-space: nowrap;
	}
	.group th {
		text-align: left;
		padding: 22px 12px 8px;
		font-size: 1.05rem;
		font-weight: 600;
		border-bottom: 1px solid var(--line);
	}
	tbody:first-of-type .group th {
		padding-top: 14px;
	}
	.group .mono {
		color: var(--muted);
		font-size: 0.8rem;
		font-weight: 400;
		margin-left: 4px;
	}
	td {
		padding: 12px;
		border-bottom: 1px solid var(--line);
		vertical-align: top;
	}
	tbody tr:not(.group):hover td {
		background: color-mix(in srgb, var(--ink) 3%, transparent);
	}
	tr.dim td {
		opacity: 0.6;
	}
	.name {
		min-width: 260px;
		max-width: 460px;
	}
	.nm {
		font-weight: 600;
		color: var(--ink);
		text-decoration: none;
	}
	.nm:hover {
		text-decoration: underline;
	}
	.by {
		margin-left: 6px;
		color: var(--muted);
		font-size: 0.82rem;
	}
	.by a {
		color: inherit;
	}
	.series {
		margin-left: 6px;
		font: inherit;
		font-size: 0.72rem;
		padding: 0 7px;
		border: 1px dashed color-mix(in srgb, var(--ink) 30%, transparent);
		border-radius: 999px;
		background: none;
		color: var(--ink-2);
		cursor: pointer;
		vertical-align: 1px;
	}
	.series:hover,
	.series.here {
		border-style: solid;
		border-color: var(--signal);
	}
	.desc {
		display: -webkit-box;
		margin-top: 3px;
		color: var(--muted);
		font-size: 0.84rem;
		line-height: 1.4;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	td :global(.badge) {
		font-size: 0.62rem;
		padding: 1px 7px;
		white-space: nowrap;
	}
	.date {
		white-space: nowrap;
		font-size: 0.82rem;
	}
	.date .note {
		display: block;
		color: var(--muted);
		font-size: 0.7rem;
		margin-top: 2px;
	}
	.exp {
		color: var(--signal);
		font-weight: 600;
	}
	.st-research,
	.st-discontinued {
		color: var(--muted);
	}
	.caps {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}
	.cap {
		font: inherit;
		font-size: 0.76rem;
		padding: 2px 9px;
		border-radius: 999px;
		border: 1px solid color-mix(in srgb, var(--c) 35%, transparent);
		background: color-mix(in srgb, var(--c) 10%, transparent);
		color: var(--ink-2);
		cursor: pointer;
		white-space: nowrap;
	}
	.cap.here {
		border-color: var(--c);
		color: var(--ink);
	}
	.c-links {
		white-space: nowrap;
		text-align: right;
		font-size: 0.82rem;
	}
	.c-links a + a {
		margin-left: 12px;
	}
	.bench {
		color: var(--signal);
		text-decoration: none;
	}
	.bench:hover,
	.ext:hover {
		text-decoration: underline;
	}
	.ext {
		color: var(--muted);
		text-decoration: none;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}
	.none p {
		margin: 0;
	}
	.none p + p {
		margin-top: 6px;
	}
	.muted {
		color: var(--muted);
	}
	.small {
		font-size: 0.9rem;
	}
	@media (max-width: 900px) {
		.areas {
			grid-template-columns: 1fr 1fr;
		}
	}
	@media (max-width: 640px) {
		.c-caps,
		.c-kind {
			display: none;
		}
		.name {
			min-width: 200px;
		}
	}
</style>
