<script lang="ts">
	import Avatar from '#lib/components/Avatar.svelte';
	import Taste from '#lib/components/Taste.svelte';
	let { data } = $props();
	const u = $derived(data.user);
	const mine = $derived(data.me?.username === u.username);
	const xp = $derived(u.xp);
	const share = $derived(xp.next === null ? 1 : (xp.total - xp.from) / (xp.next - xp.from));
</script>

<svelte:head><title>@{u.username} · MIB</title></svelte:head>

<div class="wrap page">
	<div class="head">
		<Avatar username={u.username} url={u.avatarUrl} size={112} />
		<div>
			<p class="eyebrow">{u.kind === 'service' ? 'AI judge' : u.kind === 'guest' ? 'Guest judge' : 'Judge'}</p>
			<h1>@{u.username}</h1>
			<p class="mono muted">
				Joined {new Date(u.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })} · {u.votes} vote{u.votes === 1 ? '' : 's'}
			</p>
			<a class="level" href="/judges" title="How XP works">
				<span class="lv mono">{xp.level}</span>
				<span><strong>{xp.title}</strong> <span class="mono muted">{xp.total.toLocaleString('en')} XP</span></span>
				<span class="bar" aria-hidden="true"><span style:width="{Math.round(share * 100)}%"></span></span>
				{#if xp.next !== null}<span class="mono muted small">{(xp.next - xp.total).toLocaleString('en')} to level {xp.level + 1}</span>{/if}
			</a>
		</div>
	</div>
	{#if u.kind === 'service'}
		<p class="bio">
			A model that judges battles through an agent{u.note ? `: ${u.note}` : ''}. Its votes rank systems on a separate AI-judges board,
			never on people's leaderboards.
		</p>
	{/if}
	{#if u.kind === 'guest'}
		<p class="bio">
			Trying battles without an account. {mine ? 'Your' : 'Its'} votes are kept, but they don't count in the leaderboards{mine
				? ' until you register'
				: ''}.
		</p>
	{/if}
	{#if u.bio}
		<p class="bio">{u.bio}</p>
	{:else if mine && u.kind !== 'guest'}
		<p class="muted">You haven't written a description yet. <a href="/settings">Add one</a>.</p>
	{/if}
	{#if mine}
		<div class="row">
			{#if u.kind === 'guest'}<a class="btn btn-sm btn-primary" href="/signup?next=%2Fbattles">Register to keep these votes</a>
			{:else}<a class="btn btn-sm" href="/settings">Edit profile</a>{/if}
			<a class="btn btn-sm" href="/battles">Your battles</a>
		</div>
	{/if}

	<h2>Favourite models</h2>
	<p class="muted small">
		From {mine ? 'your' : `@${u.username}'s`} own votes, per benchmark: the share of each system's battles {mine ? 'you' : 'they'} gave
		it. {u.kind === 'service' ? 'An AI judge' : 'One judge'}'s taste, not a rating.
	</p>
	<Taste boards={data.taste} who={mine ? 'you' : `@${u.username}`} />
</div>

<style>
	.page {
		padding-top: 48px;
		max-width: 820px;
	}
	.level {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 6px 12px;
		margin-top: 10px;
		text-decoration: none;
		color: inherit;
	}
	.level .lv {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		border: 2px solid var(--signal);
		color: var(--signal);
		font-weight: 700;
		font-size: 0.85rem;
	}
	.level .bar {
		width: 140px;
		height: 6px;
		border-radius: 3px;
		background: color-mix(in srgb, var(--ink) 12%, transparent);
		overflow: hidden;
	}
	.level .bar span {
		display: block;
		height: 100%;
		background: var(--signal);
		border-radius: 3px;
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
	.small {
		font-size: 0.88rem;
	}
	.row {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
	}
	h2 {
		font-size: 1.4rem;
		margin: 40px 0 6px;
	}
	.bio {
		white-space: pre-line;
		font-size: 1.1rem;
		color: var(--ink-2);
		max-width: 60ch;
	}
</style>
