<script lang="ts">
	// Before the first battle: how it works and the community rules, on one
	// screen. Agreeing is the only way on; the rules stay readable at /rules.
	import { page } from '$app/state';
	import type { Rules } from '#lib/api.ts';
	import HowItWorks from '#lib/components/HowItWorks.svelte';
	import RulesList from '#lib/components/RulesList.svelte';

	let { onagree, busy = false, error = null }: { onagree: (version: number) => void; busy?: boolean; error?: string | null } = $props();
	let rules = $state<Rules | null>(null);
	/** Agreed to an earlier version: the rules changed since. */
	const changed = $derived((page.data.me?.rulesAgreed ?? 0) > 0);
</script>

<section class="intro card" aria-labelledby="intro-title">
	{#if changed}
		<p class="eyebrow">Before your next battle</p>
		<h1 id="intro-title">The rules have changed</h1>
		{#if rules}<p class="changes">{rules.changes}</p>{/if}
	{:else}
		<p class="eyebrow">Before your first battle</p>
		<h1 id="intro-title">How battles work</h1>
		<HowItWorks />
	{/if}
	<h2>A few rules</h2>
	<RulesList bind:rules />
	<div class="actions">
		<button class="btn btn-signal" disabled={!rules || busy} onclick={() => rules && onagree(rules.version)}>
			{busy ? 'One moment…' : changed ? 'I agree, back to judging →' : 'I agree, start judging →'}
		</button>
		<a class="muted small" href="/rules" target="_blank">Read them later at /rules</a>
	</div>
	{#if error}<p class="error">{error}</p>{/if}
</section>

<style>
	.intro {
		max-width: 860px;
		margin: 8px auto 0;
		padding: 32px;
	}
	h1 {
		margin: 0 0 20px;
	}
	.changes {
		margin: 0;
		padding: 10px 14px;
		border-left: 3px solid var(--signal);
		background: color-mix(in srgb, var(--signal) 8%, transparent);
		border-radius: 0 10px 10px 0;
	}
	h2 {
		font-size: 1.15rem;
		margin: 26px 0 12px;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 16px;
		align-items: center;
		margin-top: 24px;
	}
	.muted {
		color: var(--muted);
	}
	.small {
		font-size: 0.85rem;
	}
</style>
