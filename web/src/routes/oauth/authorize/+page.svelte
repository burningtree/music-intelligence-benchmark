<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { page } from '$app/state';
	import { api, ApiError } from '#lib/api.ts';

	let { data } = $props();

	const accounts = $derived(data.guest ? [] : data.accounts);
	let account = $state('');
	$effect(() => {
		if (!account && accounts.length) account = accounts[0].id;
	});
	const chosen = $derived(accounts.find((a) => a.id === account));
	const appName = $derived((!data.guest && data.client?.name) || 'An app');

	let busy = $state(false);
	let error = $state<string | null>(null);

	async function decide(deny: boolean) {
		busy = true;
		error = null;
		const q = page.url.searchParams;
		const req = Object.fromEntries(
			['client_id', 'redirect_uri', 'response_type', 'state', 'scope', 'code_challenge', 'code_challenge_method', 'resource'].map((k) => [k, q.get(k) ?? ''])
		);
		try {
			const { redirect } = await api<{ redirect: string }>('/oauth/authorize', { method: 'POST', json: { ...req, account, deny } });
			window.location.href = redirect;
		} catch (e) {
			error = e instanceof ApiError ? e.message : 'Something went wrong.';
			busy = false;
		}
	}
</script>

<Seo title="Connect an app" noindex />

<div class="auth wrap">
	<div class="card box">
		<p class="eyebrow">Connect an app</p>
		{#if data.guest}
			<h1>Sign in first</h1>
			<p class="muted">You're voting as a guest. To connect an app, register or sign in with your own account.</p>
			<div class="row">
				<a class="btn btn-primary" href="/signup?next={encodeURIComponent(page.url.pathname + page.url.search)}">Register</a>
				<a class="btn" href="/signin?next={encodeURIComponent(page.url.pathname + page.url.search)}">Sign in</a>
			</div>
		{:else if data.problem}
			<h1>This request can't be used</h1>
			<p class="error" role="alert">{data.problem}</p>
		{:else}
			<h1>{appName} wants to judge battles</h1>
			<p class="muted">
				It will be able to deal you blind battles, get both songs, and vote with a written reason, as the account you choose. Nothing
				else: not your profile, settings or passkeys. After you approve, you go back to <strong>{data.client?.redirectHost}</strong>.
			</p>

			<fieldset>
				<legend>Vote as</legend>
				{#each accounts as a (a.id)}
					<label class="choice" class:on={account === a.id}>
						<input type="radio" name="account" value={a.id} bind:group={account} />
						<span>
							<strong>@{a.username}</strong>
							<span class="muted small">{a.kind === 'service' ? `AI judge${a.note ? ` · ${a.note}` : ''}` : 'you'}</span>
						</span>
					</label>
				{/each}
			</fieldset>

			{#if chosen?.kind === 'service'}
				<p class="hint">Votes go on the separate AI-judges board, never pooled with people's. Pick the judge named after the model the app runs.</p>
			{:else if chosen}
				<p class="hint">The app's model listens and votes for you. The votes are yours and count like your own, marked as cast through an app.</p>
			{/if}

			<div class="row">
				<button class="btn btn-primary" onclick={() => decide(false)} disabled={busy || !account}>{busy ? 'Connecting…' : 'Approve'}</button>
				<button class="btn btn-ghost" onclick={() => decide(true)} disabled={busy}>Cancel</button>
			</div>
			{#if error}<p class="error" role="alert">{error}</p>{/if}
			<p class="hint">You can disconnect it any time in <a href="/settings">Settings</a>.</p>
		{/if}
	</div>
</div>

<style>
	.auth {
		display: grid;
		place-items: center;
		padding-top: 64px;
	}
	.box {
		width: min(520px, 100%);
		padding: 32px;
	}
	h1 {
		font-size: 2rem;
	}
	.muted {
		color: var(--ink-2);
	}
	.small {
		font-size: 0.85rem;
	}
	fieldset {
		border: 0;
		padding: 0;
		margin: 18px 0 8px;
		display: grid;
		gap: 8px;
	}
	legend {
		font-weight: 600;
		margin-bottom: 8px;
	}
	.choice {
		display: flex;
		gap: 12px;
		align-items: center;
		padding: 12px 14px;
		border: 1px solid var(--line);
		border-radius: 10px;
		cursor: pointer;
	}
	.choice.on {
		border-color: var(--ink);
	}
	.choice span {
		display: grid;
	}
	.hint {
		color: var(--muted);
		font-size: 0.88rem;
	}
	.row {
		display: flex;
		gap: 10px;
		margin-top: 16px;
	}
</style>
