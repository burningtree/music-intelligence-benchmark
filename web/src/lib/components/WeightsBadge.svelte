<script lang="ts">
	import { WEIGHTS_LABEL, mixedText, type FamilyWeights, type Weights } from '#lib/api.ts';
	import Tip from '#lib/components/ui/Tip.svelte';
	/** One model's weights, or a family's: "mixed" lists what its models have in a tooltip. */
	let { weights, members = [] }: { weights: FamilyWeights; members?: Weights[] } = $props();
</script>

{#if weights === 'mixed'}<Tip text={mixedText(members)}><span class="badge w-mixed">Mixed</span></Tip>{:else}<span class="badge w-{weights}">{WEIGHTS_LABEL[weights] ?? weights}</span>{/if}

<style>
	.w-open {
		color: var(--ok);
		border-color: color-mix(in srgb, var(--ok) 40%, transparent);
	}
	.w-closed {
		color: var(--muted);
	}
	.w-mixed {
		color: var(--ink-2);
		border-style: dashed;
		cursor: help;
	}
</style>
