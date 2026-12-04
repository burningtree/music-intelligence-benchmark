<script lang="ts">
	import Ago from '#lib/components/Ago.svelte';
	import RatingTable from '#lib/components/RatingTable.svelte';

	let { data } = $props();
	const live = $derived(data.boards.filter((x) => x.family.status === 'active'));
	const prep = $derived(data.boards.filter((x) => x.family.status !== 'active'));
</script>

<svelte:head><title>Leaderboards · MIB</title></svelte:head>

<div class="wrap page">
	<p class="eyebrow">Results</p>
	<h1>Leaderboards</h1>
	<p class="lede">
		Music AI is not one skill, so there is no overall "best music AI": each benchmark has its own ranking, pooled over its tasks
		with each task weighted equally, and a 95% interval on every rating.
	</p>
	{#each live as x (x.family.code)}
		{@const rows = x.board?.rows ?? []}
		<div class="board tone-{x.family.area}">
			<div class="board-head">
				<div class="title">
					<span class="code">{x.family.code}</span>
					<h2><a href="/benchmarks/{x.family.slug}">{x.family.title}</a></h2>
				</div>
				<a class="btn btn-sm" href="/benchmarks/{x.family.slug}">Per-task rankings →</a>
			</div>
			{#if rows.length}
				<RatingTable {rows} systems={x.board!.systems} compact />
				<p class="mono muted meta">
					{x.board!.votesRated} votes · {x.board!.experiments.length}
					{x.board!.experiments.length === 1 ? 'task' : 'tasks'} · updated <Ago at={x.board!.computedAt} />
				</p>
			{:else}
				<p class="muted">No votes rated yet.</p>
			{/if}
		</div>
	{:else}
		<p class="muted">No benchmark is open for voting yet.</p>
	{/each}
	{#if prep.length}
		<p class="eyebrow later">In preparation · get a leaderboard when they open</p>
		<div class="prep">
			{#each prep as x (x.family.code)}
				<a class="badge tone-{x.family.area}" href="/benchmarks/{x.family.slug}">
					<span class="code">{x.family.code}</span>
					{x.family.title} <span class="phase">{x.family.phase}</span>
				</a>
			{/each}
		</div>
		<p class="muted"><a href="/#benchmarks">All ten benchmarks →</a></p>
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
		margin-top: 28px;
	}
	.board-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		flex-wrap: wrap;
		margin-bottom: 10px;
	}
	.title {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.title h2 {
		margin: 0;
		font-size: 1.35rem;
	}
	.title h2 a {
		text-decoration: none;
	}
	.meta {
		margin: 8px 0 0;
		font-size: 0.85rem;
	}
	.later {
		margin-top: 40px;
	}
	.prep {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 10px 0 14px;
	}
	.prep .badge {
		text-transform: none;
		font-family: var(--font-sans);
		font-size: 0.85rem;
		text-decoration: none;
		padding: 5px 10px 5px 5px;
	}
	.phase {
		color: var(--muted);
		font-size: 0.78rem;
		margin-left: 4px;
	}
</style>
