<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import MakerLogo from '#lib/components/MakerLogo.svelte';
	import WeightsBadge from '#lib/components/WeightsBadge.svelte';

	let { data } = $props();
	const v = $derived(data.vendor);
	const meta = $derived(v.meta as Record<string, any>);
	// Best family rating among a model's variants, for the model list.
	const best = (ids: string[]) =>
		data.families
			.filter((p) => ids.includes(p.system) && p.row.rating != null)
			.sort((a, b) => (b.row.rating ?? 0) - (a.row.rating ?? 0))[0];
</script>

<Seo
	title="{v.name}: music AI models"
	description={meta.description ?? `${v.name}'s music AI models and tools, with their blind benchmark results.`}
	jsonld={{ '@context': 'https://schema.org', '@type': 'Organization', name: v.name, ...(meta.description ? { description: meta.description } : {}), ...(meta.url ? { sameAs: meta.url } : {}) }}
/>

<div class="wrap page">
	<p class="eyebrow"><a href="/vendors">Vendors</a></p>
	<div class="titled">
		<MakerLogo logo={meta.logo} name={v.name} size={52} />
		<h1>{v.name}</h1>
	</div>
	{#if meta.description}<p class="lede">{meta.description}</p>{/if}
	{#if meta.url}<p><a href={meta.url} rel="external noopener">{meta.url}</a></p>{/if}

	<h2>Models</h2>
	{#if data.models.length === 0}
		<p class="muted">No models yet.</p>
	{:else}
		<div class="models">
			{#each data.models as m (m.id)}
				{@const top = best(m.variants.map((s) => s.id))}
				<a class="model card" href="/models/{m.id}">
					<div class="mhead">
						<h3 class="who"><MakerLogo logo={m.meta.logo ?? meta.logo} name={m.name} size={24} />{m.name}</h3>
						<WeightsBadge weights={m.weights} />
					</div>
					{#if m.meta.description}<p class="desc">{m.meta.description}</p>{/if}
					{#if m.variants.length > 1 || top}
						<p class="foot muted">
							{#if m.variants.length > 1}{m.variants.length} variants: {m.variants.map((s) => s.variant).join(', ')}{/if}
							{#if m.variants.length > 1 && top}·{/if}
							{#if top}{top.code} rating <span class="mono">{Math.round(top.row.rating ?? 0)}</span>{/if}
						</p>
					{/if}
				</a>
			{/each}
		</div>
	{/if}
</div>

<style>
	.who {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
	.titled {
		display: flex;
		align-items: center;
		gap: 16px;
	}
	.titled h1 {
		margin: 0;
	}
	.page {
		padding-top: 40px;
		max-width: 820px;
	}
	.eyebrow a {
		color: inherit;
	}
	.muted {
		color: var(--muted);
	}
	.models {
		display: grid;
		gap: 14px;
		margin-top: 14px;
	}
	.model {
		display: block;
		color: inherit;
		text-decoration: none;
	}
	.model:hover {
		border-color: var(--ink-2);
	}
	.mhead {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}
	.mhead h3 {
		margin: 0;
	}
	.desc {
		color: var(--ink-2);
		margin: 8px 0 0;
		display: -webkit-box;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.foot {
		margin: 10px 0 0;
		font-size: 0.88rem;
	}
</style>
