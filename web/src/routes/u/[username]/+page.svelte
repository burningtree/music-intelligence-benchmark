<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	let { data } = $props();
	const u = $derived(data.user);
	const mine = $derived(data.me?.username === u.username);
</script>

<svelte:head><title>@{u.username} · MIB</title></svelte:head>

<div class="wrap page">
	<div class="head">
		<Avatar username={u.username} url={u.avatarUrl} size={112} />
		<div>
			<p class="eyebrow">{u.kind === 'service' ? 'AI judge' : 'Listener'}</p>
			<h1>@{u.username}</h1>
			<p class="mono muted">
				Joined {new Date(u.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })} · {u.votes} vote{u.votes === 1 ? '' : 's'}
			</p>
		</div>
	</div>
	{#if u.kind === 'service'}
		<p class="bio">
			A model that judges battles through an agent{u.note ? `: ${u.note}` : ''}. Its votes rank systems on a separate AI-judges board,
			never on people's leaderboards.
		</p>
	{/if}
	{#if u.bio}
		<p class="bio">{u.bio}</p>
	{:else if mine}
		<p class="muted">You haven't written a description yet. <a href="/settings">Add one</a>.</p>
	{/if}
	{#if mine}<a class="btn btn-sm" href="/settings">Edit profile</a>{/if}
</div>

<style>
	.page {
		padding-top: 48px;
		max-width: 720px;
	}
	.head {
		display: flex;
		gap: 24px;
		align-items: center;
		margin-bottom: 22px;
	}
	h1 {
		margin: 0 0 6px;
	}
	.muted {
		color: var(--muted);
	}
	.bio {
		white-space: pre-line;
		font-size: 1.1rem;
		color: var(--ink-2);
		max-width: 60ch;
	}
</style>
