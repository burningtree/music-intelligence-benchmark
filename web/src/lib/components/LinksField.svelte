<script lang="ts">
	// Up to six profile links, one input each; the site's name shows beside it.
	import { describeLink } from '#lib/links.ts';

	let { links = $bindable() }: { links: string[] } = $props();
	const site = (l: string) => (l.trim() ? describeLink(l.includes('://') ? l : 'https://' + l).site : '');
</script>

<div class="links">
	{#each links as _, i (i)}
		<div class="link-row">
			<input
				type="text"
				inputmode="url"
				autocapitalize="none"
				spellcheck="false"
				maxlength="300"
				bind:value={links[i]}
				placeholder="https://open.spotify.com/user/…"
				aria-label="Link {i + 1}"
			/>
			<span class="site hint">{site(links[i])}</span>
			<button type="button" class="btn btn-sm btn-ghost" onclick={() => (links = links.length > 1 ? links.filter((_, j) => j !== i) : [''])} aria-label="Remove link {i + 1}">✕</button>
		</div>
	{/each}
	{#if links.length < 6}
		<button type="button" class="btn btn-sm add" onclick={() => (links = [...links, ''])}>Add a link</button>
	{:else}<span class="hint">Up to 6 links.</span>{/if}
</div>

<style>
	.links {
		display: grid;
		gap: 8px;
	}
	.link-row {
		display: grid;
		grid-template-columns: 1fr auto auto;
		gap: 8px;
		align-items: center;
	}
	.site {
		min-width: 90px;
		margin: 0;
	}
	.add {
		justify-self: start;
	}
</style>
