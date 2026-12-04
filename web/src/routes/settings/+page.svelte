<script lang="ts">
	import { goto, invalidate, invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import { api, ApiError, type Me } from '#lib/api.ts';
	import { addPasskey, passkeyError } from '#lib/passkeys.ts';
	import Avatar from '#lib/components/Avatar.svelte';

	let { data } = $props();
	const me = $derived(data.me!);

	let bio = $state('');
	let bioInit = false;
	$effect(() => {
		if (!bioInit && data.me) {
			bio = data.me.bio;
			bioInit = true;
		}
	});

	let savingBio = $state(false);
	let bioMsg = $state<{ ok: boolean; text: string } | null>(null);
	let avatarBusy = $state(false);
	let avatarMsg = $state<string | null>(null);
	let keyMsg = $state<{ ok: boolean; text: string } | null>(null);
	let fileInput: HTMLInputElement | undefined = $state();

	async function saveBio(e: SubmitEvent) {
		e.preventDefault();
		savingBio = true;
		bioMsg = null;
		try {
			await api<Me>('/me', { method: 'PATCH', json: { bio } });
			await invalidate('app:me');
			bioMsg = { ok: true, text: 'Saved.' };
		} catch (err) {
			bioMsg = { ok: false, text: err instanceof ApiError ? err.message : 'Could not save.' };
		} finally {
			savingBio = false;
		}
	}

	/** Crop to a centred square and scale to 256 px before upload. */
	async function resize(file: File): Promise<Blob> {
		const bitmap = await createImageBitmap(file);
		const side = Math.min(bitmap.width, bitmap.height);
		const canvas = document.createElement('canvas');
		canvas.width = canvas.height = 256;
		const ctx = canvas.getContext('2d')!;
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
		const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.88));
		if (blob && blob.type === 'image/webp') return blob;
		return new Promise((r) => canvas.toBlob((b) => r(b!), 'image/png'));
	}

	async function onFile(e: Event) {
		const file = (e.currentTarget as HTMLInputElement).files?.[0];
		if (!file) return;
		avatarBusy = true;
		avatarMsg = null;
		try {
			const blob = await resize(file);
			const form = new FormData();
			form.append('avatar', blob, 'avatar');
			await api<Me>('/me/avatar', { method: 'PUT', body: form });
			await invalidate('app:me');
		} catch (err) {
			avatarMsg = err instanceof ApiError ? err.message : 'That image could not be used.';
		} finally {
			avatarBusy = false;
			if (fileInput) fileInput.value = '';
		}
	}

	async function removeAvatar() {
		avatarBusy = true;
		try {
			await api<Me>('/me/avatar', { method: 'DELETE' });
			await invalidate('app:me');
		} finally {
			avatarBusy = false;
		}
	}

	async function newPasskey() {
		keyMsg = null;
		try {
			await addPasskey();
			await invalidate('app:passkeys');
			keyMsg = { ok: true, text: 'Passkey added.' };
		} catch (err) {
			keyMsg = { ok: false, text: passkeyError(err) };
		}
	}

	async function removePasskey(id: string) {
		keyMsg = null;
		try {
			await api(`/me/passkeys/${id}`, { method: 'DELETE' });
			await invalidate('app:passkeys');
		} catch (err) {
			keyMsg = { ok: false, text: err instanceof ApiError ? err.message : 'Could not remove the passkey.' };
		}
	}

	let connMsg = $state<string | null>(null);
	async function disconnect(id: string) {
		connMsg = null;
		try {
			await api(`/me/connections/${id}`, { method: 'DELETE' });
			await invalidate('app:connections');
		} catch (err) {
			connMsg = err instanceof ApiError ? err.message : 'Could not disconnect the app.';
		}
	}

	async function signOut() {
		await api('/auth/logout', { method: 'POST' });
		await invalidateAll();
		goto('/');
	}

	const date = (s: string | null) => (s ? new Date(s).toLocaleDateString(undefined, { dateStyle: 'medium' }) : 'never');
</script>

<svelte:head><title>Settings · MIB</title></svelte:head>

<div class="wrap page">
	<p class="eyebrow">Settings</p>
	<h1>@{me.username}</h1>
	<p class="muted">Your username is permanent. Everything else here can be changed. <a href="/u/{me.username}">View public profile</a></p>

	<section class="card">
		<h3>Avatar</h3>
		<div class="avatar-row">
			<Avatar username={me.username} url={me.avatarUrl} size={88} />
			<div class="col">
				<div class="row">
					<button class="btn btn-sm" onclick={() => fileInput?.click()} disabled={avatarBusy}>
						{avatarBusy ? 'Uploading…' : me.avatarUrl ? 'Change image' : 'Upload image'}
					</button>
					{#if me.avatarUrl}<button class="btn btn-sm btn-ghost" onclick={removeAvatar} disabled={avatarBusy}>Remove</button>{/if}
				</div>
				<p class="hint">PNG, JPEG, WebP or GIF. It is cropped to a square and resized to 256 px in your browser.</p>
				{#if avatarMsg}<p class="error">{avatarMsg}</p>{/if}
			</div>
			<input bind:this={fileInput} class="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onchange={onFile} />
		</div>
	</section>

	<section class="card">
		<h3>Profile description</h3>
		<form onsubmit={saveBio}>
			<label class="visually-hidden" for="bio">Description</label>
			<textarea id="bio" rows="4" maxlength="500" bind:value={bio} placeholder="What do you listen to? What do you play?"></textarea>
			<div class="row between">
				<span class="hint">{bio.length}/500 · plain text</span>
				<button class="btn btn-sm btn-primary" disabled={savingBio || bio === me.bio}>{savingBio ? 'Saving…' : 'Save'}</button>
			</div>
			{#if bioMsg}<p class={bioMsg.ok ? 'success' : 'error'}>{bioMsg.text}</p>{/if}
		</form>
	</section>

	<section class="card">
		<h3>Passkeys</h3>
		{#if page.url.searchParams.has('link')}
			<p class="notice">You signed in with a one-time link. Add a passkey for this site now: the link works only once.</p>
		{/if}
		<p class="muted small">Add a passkey on another device so you can still sign in if you lose this one.</p>
		<ul class="keys">
			{#each data.passkeys as k (k.id)}
				<li>
					<div>
						<strong>{k.name}</strong>
						<p class="hint">Added {date(k.createdAt)} · last used {date(k.lastUsedAt)}</p>
					</div>
					{#if data.passkeys.length > 1}
						<button class="btn btn-sm btn-ghost" onclick={() => removePasskey(k.id)}>Remove</button>
					{/if}
				</li>
			{/each}
		</ul>
		<button class="btn btn-sm" onclick={newPasskey}>Add a passkey</button>
		{#if keyMsg}<p class={keyMsg.ok ? 'success' : 'error'}>{keyMsg.text}</p>{/if}
	</section>

	<section class="card">
		<h3>Connected apps</h3>
		<p class="muted small">
			Chat apps such as ChatGPT can judge battles through MCP once you approve them. Add <code>{page.url.origin}/api/mcp</code> as a
			custom MCP server with OAuth.
		</p>
		{#if data.connections.length}
			<ul class="keys">
				{#each data.connections as c (c.id)}
					<li>
						<div>
							<strong>{c.app}</strong> as @{c.account}{c.kind === 'service' ? ' (AI judge)' : ''}
							<p class="hint">Connected {date(c.createdAt)} · last used {date(c.lastUsedAt)}</p>
						</div>
						<button class="btn btn-sm btn-ghost" onclick={() => disconnect(c.id)}>Disconnect</button>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">No apps connected.</p>
		{/if}
		{#if connMsg}<p class="error">{connMsg}</p>{/if}
	</section>

	<button class="btn" onclick={signOut}>Sign out</button>
</div>

<style>
	.page {
		padding-top: 40px;
		max-width: 680px;
		display: grid;
		gap: 14px;
	}
	.page > h1,
	.page > p {
		margin: 0;
	}
	.page > button {
		justify-self: start;
		margin-top: 8px;
	}
	h3 {
		margin-top: 0;
	}
	.muted {
		color: var(--muted);
	}
	.small {
		font-size: 0.92rem;
	}
	.avatar-row {
		display: flex;
		gap: 18px;
		align-items: center;
	}
	.row {
		display: flex;
		gap: 8px;
		align-items: center;
	}
	.between {
		justify-content: space-between;
		margin-top: 8px;
	}
	.keys {
		list-style: none;
		padding: 0;
		margin: 0 0 12px;
	}
	.keys li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 10px 0;
		border-bottom: 1px solid var(--line);
	}
	.keys .hint {
		margin: 2px 0 0;
	}
</style>
