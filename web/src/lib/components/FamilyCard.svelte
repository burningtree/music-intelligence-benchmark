<script lang="ts">
	import type { Family } from '#lib/api.ts';
	let { family }: { family: Family } = $props();
</script>

<a class="fam tone-{family.area}" class:active={family.status === 'active'} href="/benchmarks/{family.slug}">
	<div class="top">
		<span class="code">{family.code}</span>
		{#if family.status === 'active'}
			<span class="badge badge-signal dot">Live</span>
		{:else}
			<span class="badge">In preparation</span>
		{/if}
	</div>
	<h3>{family.title}</h3>
	<p>{family.summary}</p>
	<span class="phase mono">{family.phase}</span>
</a>

<style>
	.fam {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 18px;
		border-radius: var(--radius);
		border: 1px solid var(--line);
		background: var(--surface);
		text-decoration: none;
		position: relative;
		overflow: hidden;
		transition:
			border-color 0.15s,
			transform 0.15s;
	}
	.fam::before {
		content: '';
		position: absolute;
		inset: 0 auto 0 0;
		width: 3px;
		background: var(--c);
		opacity: 0.8;
	}
	.fam:hover {
		border-color: var(--c);
		transform: translateY(-1px);
	}
	.fam.active {
		border-color: color-mix(in srgb, var(--c) 45%, var(--line));
		background: linear-gradient(180deg, color-mix(in srgb, var(--c) 7%, var(--surface)), var(--surface));
	}
	.top {
		display: flex;
		justify-content: space-between;
		align-items: center;
	}
	h3 {
		margin: 8px 0 2px;
		font-size: 1.35rem;
	}
	p {
		color: var(--ink-2);
		font-size: 0.92rem;
		margin: 0;
		flex: 1;
	}
	.phase {
		color: var(--muted);
		font-size: 0.72rem;
		margin-top: 8px;
	}
</style>
