<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import { page } from '$app/state';
	import { goto, invalidateAll } from '$app/navigation';
	import { browserSupportsWebAuthn } from '@simplewebauthn/browser';
	import { api } from '#lib/api.ts';
	import { passkeyError, register, safeNext } from '#lib/passkeys.ts';

	let username = $state('');
	let check = $state<{ username: string; available: boolean; reason?: string } | null>(null);
	let busy = $state(false);
	let error = $state<string | null>(null);
	let supported = $state(true);
	let timer: ReturnType<typeof setTimeout>;
	/** A guest registering keeps its account: history and votes come along and start counting. */
	const guest = $derived(page.data.me?.kind === 'guest' ? page.data.me : null);

	const name = $derived(username.trim().toLowerCase());
	const canSubmit = $derived(!!check && check.username === name && check.available && !busy);

	$effect(() => {
		supported = browserSupportsWebAuthn();
	});

	$effect(() => {
		const n = name;
		clearTimeout(timer);
		check = null;
		if (!n) return;
		timer = setTimeout(async () => {
			try {
				const res = await api<{ username: string; available: boolean; reason?: string }>(`/usernames/${encodeURIComponent(n)}`);
				if (res.username === name) check = res;
			} catch {
				/* ignore; the server re-checks on submit */
			}
		}, 250);
	});

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!canSubmit) return;
		busy = true;
		error = null;
		try {
			await register(name);
			// Ask the judge questionnaire next, even over a battle (see +layout.svelte).
			sessionStorage.setItem('mib:joined', '1');
			await invalidateAll();
			goto(safeNext(page.url.searchParams.get('next')));
		} catch (err) {
			error = passkeyError(err);
		} finally {
			busy = false;
		}
	}
</script>

<Seo title="Join as a judge" description="Join the Music Intelligence Benchmark as a judge: listen to blind battles between music AI systems, shape public rankings and discover your own taste." />

<div class="auth wrap">
	<div class="card box">
		<p class="eyebrow">Become a judge</p>
		<h1>{guest ? 'Register to keep your votes' : 'Create your account'}</h1>
		{#if guest}
			<p class="keep">
				{#if guest.votes}Your {guest.votes} guest vote{guest.votes === 1 ? '' : 's'} and battle history move to the new account and
					start counting in the leaderboards.{:else}The battles you started as a guest move to the new account.{/if}
			</p>
		{/if}
		<p class="muted">
			Pick a username and save a passkey on this device. No password and no email: your device's screen lock (Face ID, Touch ID,
			Windows Hello or a security key) is how you sign in.
		</p>
		{#if !supported}
			<p class="error">This browser does not support passkeys. Try a recent version of Safari, Chrome, Edge or Firefox.</p>
		{/if}
		<form onsubmit={submit}>
			<label for="username">Username</label>
			<div class="field">
				<span class="at">@</span>
				<input
					id="username"
					type="text"
					bind:value={username}
					autocomplete="username webauthn"
					autocapitalize="none"
					spellcheck="false"
					maxlength="24"
					placeholder="your-name"
					required
				/>
			</div>
			<p class="hint" aria-live="polite">
				{#if !name}
					3–24 characters: lowercase letters, digits, - and _. Shown on your public profile; it can't be changed later.
				{:else if !check}
					Checking…
				{:else if check.available}
					<span class="success">@{check.username} is available.</span>
				{:else}
					<span class="error">{check.reason}</span>
				{/if}
			</p>
			<button class="btn btn-primary submit" disabled={!canSubmit || !supported}>
				{busy ? 'Waiting for your passkey…' : 'Create passkey & join'}
			</button>
			{#if error}<p class="error" role="alert">{error}</p>{/if}
		</form>
		<p class="switch">Already have an account? <a href="/signin{page.url.search}">Sign in</a></p>
	</div>
</div>

<style>
	.keep {
		font-weight: 600;
	}
	.auth {
		display: grid;
		place-items: center;
		padding-top: 64px;
	}
	.box {
		width: min(460px, 100%);
		padding: 32px;
	}
	h1 {
		font-size: 2.4rem;
	}
	.muted {
		color: var(--ink-2);
	}
	form {
		margin-top: 22px;
	}
	.field {
		position: relative;
	}
	.at {
		position: absolute;
		left: 13px;
		top: 50%;
		transform: translateY(-50%);
		color: var(--muted);
	}
	.field input {
		padding-left: 30px;
	}
	.submit {
		width: 100%;
		margin-top: 16px;
	}
	.switch {
		margin: 20px 0 0;
		font-size: 0.92rem;
		color: var(--muted);
	}
</style>
