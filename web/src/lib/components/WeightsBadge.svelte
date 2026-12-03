<script lang="ts">
	import { WEIGHTS_LABEL, type Weights } from '#lib/api.ts';
	let { weights }: { weights: Weights } = $props();
</script>

<span class="badge w-{weights}">{WEIGHTS_LABEL[weights] ?? weights}</span>

<style>
	.w-open {
		color: var(--ok);
		border-color: color-mix(in srgb, var(--ok) 40%, transparent);
	}
	.w-closed {
		color: var(--muted);
	}
</style>
