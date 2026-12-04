<script lang="ts">
	import { PUBLIC_SPEC_URL } from '$app/env/public';
	import { AREA_LABEL, type Area } from '#lib/api.ts';
	import FamilyCard from '#lib/components/FamilyCard.svelte';

	let { data } = $props();
	const liveExps = $derived(data.experiments.filter((x) => x.experiment.status === 'active'));
	const areas: Area[] = ['create', 'manipulate', 'understand', 'interact'];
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
			<a class="btn" href="/leaderboards">See leaderboards</a>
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

<section class="wrap" id="benchmarks">
	<p class="eyebrow">The suite</p>
	<h2>Ten benchmarks, four areas</h2>
	<p class="lede">
		Each benchmark covers one family of abilities, with its own tasks, evidence and leaderboard. A system that does several things gets a separate result in each
		benchmark, never one combined score. Rankings are on the <a href="/leaderboards">leaderboards</a>.
	</p>
	{#each areas as area (area)}
		{@const fams = data.families.filter((f) => f.area === area)}
		<h3 class="area tone-{area}" style:color="var(--c)">{AREA_LABEL[area]}</h3>
		<div class="grid">
			{#each fams as family (family.code)}
				<FamilyCard {family} />
			{/each}
		</div>
	{/each}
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
	#benchmarks {
		scroll-margin-top: 80px;
		padding-top: 48px;
	}
	.area {
		font-size: 1.4rem;
		margin-top: 32px;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 12px;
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
