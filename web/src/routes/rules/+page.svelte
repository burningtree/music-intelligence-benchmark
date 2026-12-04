<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { PUBLIC_SPEC_URL } from '$app/env/public';
	import HowItWorks from '#lib/components/HowItWorks.svelte';
	import RulesList from '#lib/components/RulesList.svelte';

	let { data } = $props();
	// svelte-ignore state_referenced_locally
	let rules = $state(data.rules);
	const me = $derived(data.me);
</script>

<Seo title="Community rules" description="The rules every MIB judge agrees to: listen honestly, one person one account, no coordinated voting, and open, anonymised vote data." />

<div class="wrap page">
	<p class="eyebrow">Community</p>
	<h1>How battles work</h1>
	<p class="lede">Blind listening battles between music AI systems, judged by people. Every judge agrees to these rules, and to their votes becoming open data, before their first battle.</p>
	<HowItWorks />

	<h2>Community rules</h2>
	<RulesList bind:rules />
	{#if me?.rulesAccepted}<p class="success small">You have agreed to these rules.</p>
	{:else if me?.rulesAgreed}<p class="muted small">These rules changed since you agreed. You'll be asked to agree again before your next battle.</p>{/if}

	<p class="muted small more">
		Why the rules matter, and how votes are checked: <a href="{PUBLIC_SPEC_URL}/community#community-rules" rel="external">Community rules in the specification</a>.
	</p>
	<a class="btn btn-signal" href="/battle">Start judging →</a>
</div>

<style>
	.page {
		padding-top: 40px;
		max-width: 860px;
	}
	.page :global(.how) {
		margin-top: 24px;
	}
	h2 {
		font-size: 1.4rem;
		margin: 40px 0 14px;
	}
	.muted {
		color: var(--muted);
	}
	.small {
		font-size: 0.9rem;
	}
	.more {
		margin: 28px 0 18px;
	}
</style>
