<script lang="ts">
	// The catalog: models, apps, plugins and libraries, chosen by what they do
	// (the benchmark's families), then narrowed by kind, status and weights.
	// The choice lives in the address, so a view can be shared.
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { CatalogEntry, CatalogKind, CatalogStatus, Family } from '#lib/api.ts';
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

	function set(key: string, value: string | null) {
		const u = new URL(page.url.href);
		if (value === null || u.searchParams.get(key) === value) u.searchParams.delete(key);
		else u.searchParams.set(key, value);
		goto(u, { replace: true, reset: false });
	}

	const inType = $derived(type ? data.entries.filter((e) => e.capabilities.includes(type.code)) : data.entries);
	const passes = (e: CatalogEntry, skip?: string) =>
		(skip === 'kind' || !kind || e.kind === kind) &&
		(skip === 'status' || !status || e.status === status) &&
		(skip === 'weights' || !weights || e.weights === weights);
	const shown = $derived(inType.filter((e) => passes(e)));
	/** How many each chip would show, given the other filters. */
	const count = (key: 'kind' | 'status' | 'weights', value: string) =>
		inType.filter((e) => passes(e, key) && e[key] === value).length;
	const perType = (code: string) => data.entries.filter((e) => e.capabilities.includes(code)).length;
	const filtered = $derived(!!(kind || status || weights));

	const year = (d?: string) => (d ? new Date(d + 'T00:00:00Z').toLocaleDateString('en', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : null);
</script>

<svelte:head><title>{type ? `${type.title} · ` : ''}Catalog · MIB</title></svelte:head>

<div class="wrap page">
	<p class="eyebrow">Catalog</p>
	<h1>What's out there</h1>
	<p class="lede">Explore existing and upcoming models, tools and technologies across music and audio intelligence.</p>

	<nav class="types" aria-label="What it does">
		<button class="type" class:on={!type} aria-pressed={!type} onclick={() => set('type', null)}>
			<span class="t">Everything</span><span class="n mono">{data.entries.length}</span>
		</button>
		{#each families as f (f.code)}
			{@const n = perType(f.code)}
			<button class="type" class:on={type?.code === f.code} class:empty={!n} aria-pressed={type?.code === f.code} onclick={() => set('type', f.slug)}>
				<span class="t">{f.title}</span><span class="n mono">{n}</span>
			</button>
		{/each}
	</nav>

	{#if type}
		<p class="summary">{type.summary}</p>
	{/if}

	<div class="filters" aria-label="Filters">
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
					for (const k of ['kind', 'status', 'weights']) u.searchParams.delete(k);
					goto(u, { replace: true, reset: false });
				}}>Clear filters</button
			>
		{/if}
	</div>

	{#if shown.length}
		<ul class="entries">
			{#each shown as e (e.id)}
				<li class="card entry" class:dim={e.status === 'discontinued'}>
					<div class="top">
						<div>
							<h3><a href="/models/{e.id}">{e.name}</a></h3>
							<p class="by">by <a href="/vendors/{e.vendor}">{e.vendorName}</a>{year(e.meta.released) ? ` · ${year(e.meta.released)}` : ''}</p>
						</div>
						<div class="badges">
							<span class="badge">{KINDS[e.kind] ?? e.kind}</span>
							{#if e.status !== 'available'}<span class="badge st-{e.status}">{STATUS[e.status] ?? e.status}</span>{/if}
							<WeightsBadge weights={e.weights} />
						</div>
					</div>
					{#if e.meta.description}<p class="desc">{e.meta.description}</p>{/if}
					<div class="foot">
						<span class="caps">
							{#each e.capabilities as c (c)}
								{@const f = byCode.get(c)}
								{#if f}<button class="cap" class:here={type?.code === c} onclick={() => set('type', f.slug)}>{f.title}</button>{/if}
							{/each}
						</span>
						{#each e.benchmarked as c (c)}
							{@const f = byCode.get(c)}
							{#if f}<a class="bench" href="/benchmarks/{f.slug}">Benchmarked · {f.title} →</a>{/if}
						{/each}
						{#if e.meta.url}<a class="ext" href={e.meta.url} rel="external noopener" target="_blank">Website ↗</a>{/if}
					</div>
				</li>
			{/each}
		</ul>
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
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
		gap: 8px;
		margin-top: 28px;
	}
	.type {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 10px;
		font: inherit;
		text-align: left;
		padding: 11px 14px;
		border: 1px solid var(--line);
		border-radius: 12px;
		background: var(--surface);
		color: var(--ink);
		cursor: pointer;
		transition:
			border-color 0.15s,
			background 0.15s;
	}
	.type:hover {
		border-color: color-mix(in srgb, var(--signal) 60%, var(--line));
	}
	.type.on {
		border-color: var(--signal);
		background: color-mix(in srgb, var(--signal) 12%, var(--surface));
	}
	.type.empty:not(.on) .t {
		color: var(--muted);
	}
	.type .t {
		font-weight: 500;
		font-size: 0.95rem;
	}
	.type .n {
		color: var(--muted);
		font-size: 0.8rem;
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
	.entries {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
		gap: 14px;
	}
	.entry {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.entry.dim {
		opacity: 0.65;
	}
	.top {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		align-items: flex-start;
	}
	h3 {
		margin: 0;
		font-size: 1.15rem;
	}
	h3 a {
		text-decoration: none;
		color: inherit;
	}
	h3 a:hover {
		text-decoration: underline;
	}
	.by {
		margin: 3px 0 0;
		color: var(--muted);
		font-size: 0.85rem;
	}
	.by a {
		color: inherit;
	}
	.badges {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: 5px;
	}
	.badges :global(.badge) {
		font-size: 0.62rem;
		padding: 1px 7px;
		white-space: nowrap;
	}
	.st-announced,
	.st-research {
		color: var(--signal);
		border-color: color-mix(in srgb, var(--signal) 45%, transparent);
	}
	.desc {
		margin: 0;
		color: var(--ink-2);
		font-size: 0.92rem;
		display: -webkit-box;
		-webkit-line-clamp: 4;
		line-clamp: 4;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.foot {
		margin-top: auto;
		display: flex;
		flex-wrap: wrap;
		gap: 6px 12px;
		align-items: center;
		font-size: 0.82rem;
	}
	.caps {
		display: flex;
		flex-wrap: wrap;
		gap: 5px;
		flex-basis: 100%;
	}
	.cap {
		font: inherit;
		font-size: 0.78rem;
		padding: 2px 9px;
		border-radius: 999px;
		border: 0;
		background: color-mix(in srgb, var(--ink) 7%, transparent);
		color: var(--ink-2);
		cursor: pointer;
	}
	.cap.here {
		background: color-mix(in srgb, var(--signal) 16%, transparent);
		color: var(--ink);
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
	@media (max-width: 640px) {
		.types {
			grid-template-columns: 1fr 1fr;
		}
		.entries {
			grid-template-columns: 1fr;
		}
	}
</style>
