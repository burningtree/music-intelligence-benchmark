<script lang="ts">
	import { PUBLIC_SPEC_URL } from '$app/env/public';
	import RatingTable from '#lib/components/RatingTable.svelte';

	let { data } = $props();
	const liveExps = $derived(data.experiments.filter((x) => x.experiment.status === 'active'));
	const live = $derived(data.boards.filter((x) => x.family.status === 'active'));
	const prep = $derived(data.boards.filter((x) => x.family.status !== 'active'));
</script>

<section class="hero">
	<div class="wrap">
		<p class="eyebrow">Open benchmark · Phase 1</p>
		<h1>How good is music AI, <em>really?</em></h1>
		<p class="lede">
			Listen to two tracks made from the same brief, without knowing which system made them, and pick the one you prefer.
			Every vote builds an open leaderboard with honest uncertainty, for open-weight and proprietary systems alike.
		</p>
		<div class="cta">
			{#if liveExps.length}
				<a class="btn btn-signal" href="/battle">Start listening →</a>
			{/if}
			<a class="btn" href="#leaderboards">See leaderboards</a>
		</div>
		{#if liveExps.length}
			<div class="live">
				{#each liveExps as x (x.experiment.id)}
					<a class="live-item" href="/battle">
						<span class="badge badge-signal dot">Live</span>
						<span class="t">{x.experiment.task}</span>
						<span class="mono muted">{x.experiment.systems.length} systems · {x.experiment.votes} votes</span>
					</a>
				{/each}
			</div>
		{/if}
	</div>
</section>

<section class="wrap" id="leaderboards">
	<h2>Leaderboards</h2>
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
					<h3><a href="/benchmarks/{x.family.slug}">{x.family.title}</a></h3>
				</div>
				<a class="btn btn-sm" href="/benchmarks/{x.family.slug}">Per-task rankings →</a>
			</div>
			{#if rows.length}
				<RatingTable {rows} systems={x.board!.systems} compact />
				<p class="mono muted meta">
					{x.board!.votesRated} votes · {x.board!.experiments.length}
					{x.board!.experiments.length === 1 ? 'task' : 'tasks'} · updated {new Date(x.board!.computedAt).toLocaleDateString()}
				</p>
			{:else}
				<p class="muted">No votes rated yet.</p>
			{/if}
		</div>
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
		<p class="muted"><a href="/benchmarks">All ten benchmarks →</a></p>
	{/if}
</section>

<section class="wrap how">
	<h2>How a vote works</h2>
	<ol class="steps">
		<li><span class="n">1</span><strong>Same brief.</strong> Both tracks answer the same prompt, generated under the same rules, with no hand-picking.</li>
		<li><span class="n">2</span><strong>Blind and fair.</strong> Order is random, loudness is matched, and names stay hidden until you vote.</li>
		<li><span class="n">3</span><strong>Open results.</strong> Ratings come with confidence intervals; the method and code are public.</li>
	</ol>
	<p class="muted">Read the full method in the <a href={PUBLIC_SPEC_URL + '/arena'}>specification</a>.</p>
</section>

<style>
	.hero {
		padding: 72px 0 56px;
		border-bottom: 1px solid var(--line);
		background:
			radial-gradient(1200px 300px at 80% -10%, color-mix(in srgb, var(--signal) 10%, transparent), transparent),
			var(--bg);
	}
	.hero h1 em {
		color: var(--signal-ink);
	}
	.cta {
		display: flex;
		gap: 10px;
		margin: 26px 0 22px;
		flex-wrap: wrap;
	}
	.live {
		display: grid;
		gap: 8px;
		max-width: 640px;
	}
	.live-item {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
		padding: 10px 14px;
		border: 1px solid var(--line);
		border-radius: 12px;
		background: var(--surface);
		text-decoration: none;
	}
	.live-item:hover {
		border-color: var(--line-strong);
	}
	.live-item .t {
		font-weight: 600;
	}
	.muted {
		color: var(--muted);
	}
	#leaderboards {
		scroll-margin-top: 80px;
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
	.title h3 {
		margin: 0;
	}
	.title h3 a {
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
	.steps {
		list-style: none;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 12px;
	}
	.steps li {
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		padding: 18px;
		color: var(--ink-2);
	}
	.steps strong {
		display: block;
		color: var(--ink);
		margin-bottom: 4px;
	}
	.n {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--signal-ink);
		display: block;
		margin-bottom: 8px;
	}
</style>
