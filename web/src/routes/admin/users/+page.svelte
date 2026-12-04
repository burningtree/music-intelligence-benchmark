<script lang="ts">
	import Checkbox from '#lib/components/ui/Checkbox.svelte';
	import { invalidateAll } from '$app/navigation';
	import { api, ApiError, type AdminKey, type AdminUser } from '#lib/api.ts';

	let { data } = $props();

	const people = $derived(data.users.filter((u) => u.kind === 'person'));
	const judges = $derived(data.users.filter((u) => u.kind === 'service'));
	// Guests: most recently active first. Those who never voted are hidden unless asked for
	// (they are removed after a week anyway).
	let idleGuests = $state(false);
	const guests = $derived(
		data.users
			.filter((u) => u.kind === 'guest')
			.sort((a, b) => (b.lastVoteAt ?? b.createdAt).localeCompare(a.lastVoteAt ?? a.createdAt))
	);
	const shownGuests = $derived(idleGuests ? guests : guests.filter((u) => u.votes > 0));

	// New AI judge.
	let username = $state('');
	let note = $state('');
	let busy = $state(false);
	let err = $state('');
	/** A key just made: shown once, here, until the page is left. */
	let fresh = $state<{ username: string; key: string } | null>(null);
	let copied = $state(false);

	const origin = typeof location === 'undefined' ? '' : location.origin;
	/** Lines for agents.env, the file the battle skill reads (one line per judge). */
	const setup = $derived(fresh ? `MIB_API_URL=${origin}\n${fresh.username}=${fresh.key}` : '');

	async function create(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		err = '';
		try {
			const r = await api<{ username: string; key: string }>('/admin/users', { method: 'POST', json: { username, note } });
			fresh = { username: r.username, key: r.key };
			copied = false;
			username = note = '';
			await invalidateAll();
		} catch (x) {
			err = x instanceof ApiError ? x.message : 'Could not create the account.';
		} finally {
			busy = false;
		}
	}

	async function newKey(u: AdminUser) {
		try {
			const r = await api<{ key: string }>(`/admin/users/${u.id}/keys`, { method: 'POST' });
			fresh = { username: u.username, key: r.key };
			copied = false;
			await invalidateAll();
		} catch (x) {
			alert(x instanceof ApiError ? x.message : 'Could not make a key.');
		}
	}

	async function revoke(u: AdminUser, k: AdminKey) {
		if (!confirm(`Revoke ${k.prefix}… of @${u.username}? Agents using it stop working at once.`)) return;
		try {
			await api(`/admin/keys/${k.id}`, { method: 'DELETE' });
			await invalidateAll();
		} catch (x) {
			alert(x instanceof ApiError ? x.message : 'Could not revoke the key.');
		}
	}

	async function copy() {
		await navigator.clipboard.writeText(setup);
		copied = true;
	}

	const day = (s: string | null) => (s ? new Date(s).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—');
	const active = (u: AdminUser) => u.keys.filter((k) => !k.revokedAt);
</script>

<svelte:head><title>Users · MIB</title></svelte:head>

<div class="wrap page">
	<p class="eyebrow">Users</p>
	<h1>Users</h1>
	<p class="lede">
		People sign in with passkeys. AI judges are service accounts: one per model, named after it, voting through an agent with an API key.
		Their votes make their own board and never count toward people's. Guests try battles without an account; their votes are kept but
		never rated until they register.
	</p>

	<section>
		<h2>AI judges <span class="n">{judges.length}</span></h2>

		<form class="card new" onsubmit={create}>
			<label>
				<span>Username</span>
				<span class="at"><span aria-hidden="true">@</span><input bind:value={username} placeholder="gpt-6.2-sol" required autocomplete="off" spellcheck="false" /></span>
			</label>
			<label class="grow">
				<span>What it stands for <span class="muted">(optional)</span></span>
				<input bind:value={note} placeholder="GPT-6.2 sol in Codex CLI" maxlength="200" />
			</label>
			<button class="btn btn-primary" disabled={busy || !username.trim()}>Create</button>
			{#if err}<p class="error">{err}</p>{/if}
		</form>

		{#if fresh}
			<div class="card key" role="status">
				<p><strong>API key for @{fresh.username}.</strong> Copy it now: it is not shown again. These lines go in <code>agents.env</code>.</p>
				<pre class="mono">{setup}</pre>
				<div class="row">
					<button class="btn btn-sm" onclick={copy}>{copied ? 'Copied' : 'Copy'}</button>
					<button class="btn btn-sm btn-ghost" onclick={() => (fresh = null)}>Done</button>
				</div>
				<p class="hint">
					Add the judge's line to <code>agents.env</code> where the agents run (one file holds every judge; <code>MIB_API_URL</code>
					once). With the battle skill from <code>agents/skills/battle</code> installed, ask the agent for <code>@battle 10x</code>: it
					loads its own key and says which one before judging.
				</p>
			</div>
		{/if}

		{#if judges.length}
			<div class="table-wrap">
				<table>
					<thead>
						<tr><th>Judge</th><th class="num">Votes</th><th>Last vote</th><th>API keys</th><th></th></tr>
					</thead>
					<tbody>
						{#each judges as u (u.id)}
							<tr>
								<td>
									<a href="/u/{u.username}">@{u.username}</a>
									{#if u.note}<div class="muted small">{u.note}</div>{/if}
								</td>
								<td class="num">{u.votes}</td>
								<td>{day(u.lastVoteAt)}</td>
								<td>
									{#each u.keys as k (k.id)}
										<div class="keyrow" class:revoked={k.revokedAt}>
											<span class="mono">{k.prefix}…</span>
											<span class="muted small">
												{k.revokedAt ? `revoked ${day(k.revokedAt)}` : k.lastUsedAt ? `used ${day(k.lastUsedAt)}` : 'never used'}
											</span>
											{#if !k.revokedAt}<button class="link" onclick={() => revoke(u, k)}>Revoke</button>{/if}
										</div>
									{:else}
										<span class="muted">none</span>
									{/each}
								</td>
								<td><button class="btn btn-sm" onclick={() => newKey(u)}>{active(u).length ? 'Another key' : 'New key'}</button></td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</section>

	<section>
		<h2>People <span class="n">{people.length}</span></h2>
		<div class="table-wrap">
			<table>
				<thead>
					<tr><th>Judge</th><th class="num">Votes</th><th>Last vote</th><th class="num">Passkeys</th><th>Joined</th></tr>
				</thead>
				<tbody>
					{#each people as u (u.id)}
						<tr>
							<td><a href="/u/{u.username}">@{u.username}</a>{#if u.admin}<span class="badge">editor</span>{/if}</td>
							<td class="num">{u.votes}</td>
							<td>{day(u.lastVoteAt)}</td>
							<td class="num">{u.passkeys}</td>
							<td>{day(u.createdAt)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h2>Guests <span class="n">{guests.filter((u) => u.votes > 0).length} voted · {guests.length} in all</span></h2>
		<p class="muted small">
			Accounts made by trying a battle without signing up, kept by a cookie in one browser. Their votes are not rated; guests who never
			voted are removed after a week.
		</p>
		<div class="toggle small"><Checkbox bind:checked={idleGuests} label="Show guests without votes" /></div>
		{#if shownGuests.length}
			<div class="table-wrap">
				<table>
					<thead>
						<tr><th>Guest</th><th class="num">Votes</th><th>Last vote</th><th>Started</th></tr>
					</thead>
					<tbody>
						{#each shownGuests as u (u.id)}
							<tr>
								<td><a href="/u/{u.username}">@{u.username}</a></td>
								<td class="num">{u.votes}</td>
								<td>{day(u.lastVoteAt)}</td>
								<td>{day(u.createdAt)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{:else}
			<p class="muted">{guests.length ? 'No guest has voted yet.' : 'No guests yet.'}</p>
		{/if}
	</section>
</div>

<style>
	.page {
		padding-top: 20px;
		max-width: 1160px;
	}
	section {
		margin-top: 34px;
	}
	h2 {
		font-size: 1.15rem;
		margin: 0 0 12px;
	}
	.n {
		font-family: var(--font-mono);
		font-size: 0.8rem;
		color: var(--muted);
		margin-left: 4px;
	}
	.muted {
		color: var(--muted);
	}
	.toggle {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		margin-bottom: 10px;
		cursor: pointer;
	}
	.small {
		font-size: 0.82rem;
	}
	.new {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 12px;
		padding: 14px;
		margin-bottom: 14px;
	}
	.new label {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-size: 0.85rem;
	}
	.new .grow {
		flex: 1 1 240px;
	}
	.new input {
		font: inherit;
		border: 1px solid var(--line-strong);
		border-radius: 8px;
		background: var(--bg);
		color: var(--ink);
		padding: 7px 10px;
		width: 100%;
		box-sizing: border-box;
	}
	.at {
		display: flex;
		align-items: center;
		gap: 4px;
		font-family: var(--font-mono);
	}
	.at input {
		font-family: var(--font-mono);
		width: 220px;
	}
	.new .error {
		flex-basis: 100%;
		margin: 0;
	}
	.key {
		padding: 14px;
		margin-bottom: 14px;
		border-color: var(--signal);
	}
	.key p {
		margin: 0 0 8px;
	}
	.key pre {
		margin: 0 0 10px;
		padding: 10px 12px;
		background: var(--surface-2);
		border-radius: 8px;
		overflow-x: auto;
		font-size: 0.82rem;
		user-select: all;
	}
	.row {
		display: flex;
		gap: 8px;
		margin-bottom: 8px;
	}
	.keyrow {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 8px;
		font-size: 0.85rem;
	}
	.keyrow.revoked .mono {
		text-decoration: line-through;
		color: var(--muted);
	}
	.link {
		font: inherit;
		font-size: 0.82rem;
		background: none;
		border: 0;
		padding: 0;
		color: var(--ink-2);
		text-decoration: underline;
		cursor: pointer;
	}
	.badge {
		margin-left: 8px;
	}
	td a {
		text-decoration: none;
		font-weight: 600;
	}
</style>
