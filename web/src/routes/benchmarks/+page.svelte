<script lang="ts">
	import { AREA_LABEL, type Area } from '#lib/api.ts';
	import FamilyCard from '#lib/components/FamilyCard.svelte';
	let { data } = $props();
	const areas: Area[] = ['create', 'manipulate', 'understand', 'interact'];
</script>

<svelte:head><title>Benchmarks · MIB</title></svelte:head>

<div class="wrap page">
	<p class="eyebrow">The suite</p>
	<h1>Ten benchmarks, four areas</h1>
	<p class="lede">
		Each benchmark covers one family of abilities, with its own tasks, evidence and leaderboard. A system that does several things gets a separate result in each
		benchmark, never one combined score.
	</p>
	{#each areas as area (area)}
		{@const fams = data.families.filter((f) => f.area === area)}
		<h2 class="tone-{area}" style:color="var(--c)">{AREA_LABEL[area]}</h2>
		<div class="grid">
			{#each fams as family (family.code)}
				<FamilyCard {family} />
			{/each}
		</div>
	{/each}
</div>

<style>
	.page {
		padding-top: 48px;
	}
	h2 {
		font-size: 1.6rem;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 12px;
	}
</style>
