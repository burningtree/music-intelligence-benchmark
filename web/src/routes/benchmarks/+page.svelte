<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { AREA_LABEL } from '#lib/api.ts';
	import Ago from '#lib/components/Ago.svelte';
	import RatingTable from '#lib/components/RatingTable.svelte';
	let { data } = $props();
	const live = $derived(data.boards.filter((x) => x.family.status === 'active'));
	const prep = $derived(data.boards.filter((x) => x.family.status !== 'active'));
</script>

<Seo
	title="Benchmarks: rankings of music AI"
	description="Rankings of music AI systems from blind listening battles, one per benchmark, each rating with a 95% interval. Music generation is live; nine more benchmarks are in preparation."
/>

<div class="wrap page">
	<p class="eyebrow">Ten benchmarks · four areas</p>
	<h1>Benchmarks</h1>
	<p class="lede">
		Music AI is not one skill, so there is no overall "best music AI". Each benchmark covers one family of abilities and has its own ranking, pooled over its tasks
		with each task weighted equally, and a 95% interval on every rating.
	</p>

	{#each live as x (x.family.code)}
		{@const rows = x.board?.rows ?? []}
		<section class="board tone-{x.family.area}">
			<div class="board-head">
				<div class="title">
					<span class="code">{x.family.code}</span>
					<h2><a href="/benchmarks/{x.family.slug}">{x.family.title}</a></h2>
					<span class="badge badge-signal dot">Live</span>
				</div>
				<a class="btn btn-sm" href="/benchmarks/{x.family.slug}">Tasks and per-task rankings →</a>
			</div>
			<p class="summary">{x.family.summary}</p>
			{#if rows.length}
				<RatingTable {rows} systems={x.board!.systems} compact />
				<p class="mono muted meta">
					{x.board!.votesRated} votes · {x.board!.experiments.length}
					{x.board!.experiments.length === 1 ? 'task' : 'tasks'} · updated <Ago at={x.board!.computedAt} />
				</p>
			{:else}
				<p class="muted">No votes rated yet.</p>
			{/if}
		</section>
	{:else}
		<p class="muted">No benchmark is open for voting yet.</p>
	{/each}

	{#if prep.length}
		<h2 class="later">In preparation</h2>
		<p class="muted">Each gets its own ranking when it opens for voting.</p>
		<div class="prep">
			{#each prep as x (x.family.code)}
				<a class="card tone-{x.family.area}" href="/benchmarks/{x.family.slug}">
					<span class="top"><span class="code">{x.family.code}</span><span class="area">{AREA_LABEL[x.family.area]}</span></span>
					<h3>{x.family.title}</h3>
					<p>{x.family.summary}</p>
					<span class="phase mono">{x.family.phase}</span>
				</a>
			{/each}
		</div>
	{/if}
</div>

<style>
	.page {
		padding-top: 48px;
	}
	.muted {
		color: var(--muted);
	}
	.board {
		margin-top: 36px;
	}
	.board-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
	}
	.title {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.title h2 {
		margin: 0;
		font-size: 1.8rem;
	}
	.title h2 a {
		text-decoration: none;
	}
	.summary {
		margin: 6px 0 14px;
		color: var(--ink-2);
		max-width: 70ch;
	}
	.meta {
		margin: 8px 0 0;
		font-size: 0.85rem;
	}
	.later {
		margin: 56px 0 4px;
	}
	.prep {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
		gap: 12px;
		margin-top: 18px;
	}
	.card {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 18px;
		border: 1px solid var(--line);
		border-top: 3px solid var(--c);
		border-radius: 14px;
		background: var(--surface);
		text-decoration: none;
		color: inherit;
		transition:
			border-color 0.15s,
			transform 0.15s;
	}
	.card:hover {
		border-color: var(--c);
		transform: translateY(-2px);
	}
	.card .top {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	.card .area {
		font-family: var(--font-mono);
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--c);
	}
	.card h3 {
		margin: 6px 0 0;
		font-size: 1.4rem;
	}
	.card p {
		margin: 0;
		flex: 1;
		color: var(--ink-2);
		font-size: 0.92rem;
	}
	.phase {
		margin-top: 8px;
		color: var(--muted);
		font-size: 0.72rem;
	}
</style>
