<script lang="ts">
	// The community rules, numbered; fetched once unless given.
	import { api, type Rules } from '#lib/api.ts';

	let { rules = $bindable(null) }: { rules?: Rules | null } = $props();

	$effect(() => {
		if (!rules) api<Rules>('/rules').then((r) => (rules = r));
	});
</script>

{#if rules}
	<ol class="rules">
		{#each rules.rules as r (r.title)}
			<li><strong>{r.title}.</strong>{' '}<span>{r.text}</span></li>
		{/each}
	</ol>
	<p class="note">{rules.note}</p>
{:else}
	<p class="note">Loading the rules…</p>
{/if}

<style>
	.rules {
		margin: 0;
		padding-left: 1.3em;
		display: grid;
		gap: 8px;
	}
	.rules li::marker {
		color: var(--signal);
		font-weight: 600;
	}
	.rules span {
		color: var(--ink-2);
	}
	.note {
		margin: 12px 0 0;
		font-size: 0.85rem;
		color: var(--muted);
	}
</style>
