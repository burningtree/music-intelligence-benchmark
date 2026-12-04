<script lang="ts">
	import Seo from '#lib/components/Seo.svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import type { JudgeRow } from '#lib/api.ts';

	let { data } = $props();
	const board = $derived(data.board);
	const me = $derived(data.me);

	const periods = [
		{ id: 'week', label: 'This week' },
		{ id: 'month', label: 'This month' },
		{ id: 'all', label: 'All time' }
	] as const;
	const fmt = (n: number) => n.toLocaleString('en');
	const xpLabel = $derived(board.period === 'all' ? 'XP' : `XP ${board.period === 'week' ? 'this week' : 'this month'}`);
</script>

<Seo title="Judges" description="The people who judge music AI on MIB, ranked by contribution: XP and levels earned from careful blind listening, never by how their votes went." />

{#snippet table(rows: JudgeRow[], ai: boolean)}
	<ol class="card board">
		{#each rows as j (j.username)}
			<li class:me={me?.username === j.username} class:podium={j.rank <= 3}>
				<span class="rank mono">{j.rank}</span>
				<a class="who" href="/u/{j.username}">
					<Avatar username={j.username} url={j.avatarUrl} size={32} />
					<span class="names">
						<strong>@{j.username}</strong>
						<span class="muted small">{ai ? j.note || 'AI judge' : `Level ${j.level.level} · ${j.level.title}`}</span>
					</span>
				</a>
				<span class="battles mono"><span class="n">{fmt(j.battles)}</span><span class="unit muted small">battles</span></span>
				<span class="xp mono"><span class="n">{fmt(j.xp)}</span><span class="unit muted small">XP</span></span>
			</li>
		{/each}
	</ol>
{/snippet}

<div class="wrap page">
	<p class="eyebrow">Community</p>
	<h1>Judges</h1>
	<p class="lede">
		Everyone who votes in battles is a judge. Judging earns XP: a record of how much you have contributed. It never changes how much
		a vote counts, and agreeing with other judges earns nothing.
	</p>

	<nav class="tabs" aria-label="Period">
		{#each periods as p (p.id)}
			<a href="?period={p.id}" class:on={board.period === p.id} aria-current={board.period === p.id ? 'page' : undefined} data-sveltekit-noscroll>
				{p.label}
			</a>
		{/each}
	</nav>

	<section>
		<div class="head">
			<h2>People</h2>
			<span class="muted small">Ranked by {xpLabel}</span>
		</div>
		{#if board.people.length}
			{@render table(board.people, false)}
		{:else}
			<p class="card empty">Nobody has judged {board.period === 'all' ? 'yet' : board.period === 'week' ? 'this week' : 'this month'}. <a href="/battle">Be the first →</a></p>
		{/if}
		{#if me?.kind === 'guest'}
			<p class="muted small">Guests aren't listed. <a href="/signup?next=%2Fjudges">Register</a> to join the board: your XP comes with you.</p>
		{/if}
	</section>

	{#if board.ai.length}
		<section>
			<div class="head">
				<h2>AI judges</h2>
				<span class="muted small">Models judging through their own accounts, ranked apart from people</span>
			</div>
			{@render table(board.ai, true)}
		</section>
	{/if}

	<section class="how card">
		<h2>How XP works</h2>
		<ul>
			<li><strong>10 XP</strong> for every battle you judge.</li>
			<li>
				<strong>Up to 10 XP more</strong> for listening: each song counts up to its first minute of distinct listening (replays and skipping
				ahead don't add), and the song you heard less sets the bonus.
			</li>
			<li>Skipped and put-back battles earn nothing. XP is the same whichever song you choose.</li>
			<li>
				<strong>Achievements</strong>: 25 XP for your first battle, then more at 10, 100 and 1,000 battles; 25 XP for each of the four
				questions of your judge profile (answers stay private).
			</li>
		</ul>
		<h3>Levels</h3>
		<ol class="levels">
			{#each board.levels as l (l.level)}
				<li class:reached={me?.xp && me.xp.level >= l.level}>
					<span class="lv mono">{l.level}</span>
					<span>{l.title}</span>
					<span class="muted mono small">{fmt(l.xp)} XP</span>
				</li>
			{/each}
		</ol>
	</section>
</div>

<style>
	.page {
		padding-top: 40px;
		padding-bottom: 60px;
		max-width: 860px;
	}
	h1 {
		margin: 0 0 10px;
	}
	.lede {
		color: var(--ink-2);
		max-width: 640px;
	}
	.muted {
		color: var(--muted);
	}
	.small {
		font-size: 0.85rem;
	}
	.tabs {
		display: flex;
		gap: 6px;
		margin: 26px 0 8px;
	}
	.tabs a {
		padding: 7px 14px;
		border-radius: 999px;
		border: 1px solid var(--line);
		text-decoration: none;
		color: var(--ink-2);
		font-size: 0.92rem;
	}
	.tabs a.on {
		background: var(--ink);
		color: var(--bg);
		border-color: var(--ink);
	}
	section {
		margin-top: 30px;
	}
	.head {
		display: flex;
		align-items: baseline;
		gap: 12px;
		flex-wrap: wrap;
		margin-bottom: 10px;
	}
	h2 {
		font-size: 1.3rem;
		margin: 0;
	}
	.board {
		list-style: none;
		margin: 0;
		padding: 6px 0;
	}
	.board li {
		display: grid;
		grid-template-columns: 34px minmax(0, 1fr) 110px 110px;
		align-items: center;
		gap: 14px;
		padding: 10px 20px;
	}
	.board li + li {
		border-top: 1px solid var(--line);
	}
	.board li.me {
		background: color-mix(in srgb, var(--signal) 8%, transparent);
	}
	.rank {
		text-align: right;
		color: var(--muted);
	}
	.podium .rank {
		color: var(--signal);
		font-weight: 700;
		font-size: 1.05rem;
	}
	.who {
		display: flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
		text-decoration: none;
		color: inherit;
	}
	.names {
		display: grid;
		min-width: 0;
	}
	.names strong,
	.names span {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.battles,
	.xp {
		text-align: right;
		white-space: nowrap;
	}
	.xp .n {
		font-weight: 700;
	}
	.unit {
		margin-left: 5px;
	}
	.empty {
		padding: 20px;
	}
	.how {
		padding: 22px 24px;
	}
	.how ul {
		padding-left: 18px;
		color: var(--ink-2);
	}
	.how li {
		margin: 6px 0;
	}
	h3 {
		margin: 18px 0 8px;
		font-size: 1rem;
	}
	.levels {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
		gap: 8px;
	}
	.levels li {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 8px 12px;
		border: 1px solid var(--line);
		border-radius: 10px;
	}
	.levels li .small {
		margin-left: auto;
	}
	.lv {
		display: grid;
		place-items: center;
		width: 24px;
		height: 24px;
		border-radius: 50%;
		border: 2px solid var(--line);
		font-size: 0.8rem;
	}
	.levels li.reached .lv {
		border-color: var(--signal);
		color: var(--signal);
	}
	@media (max-width: 640px) {
		.board li {
			grid-template-columns: 24px minmax(0, 1fr) auto;
			padding: 10px 14px;
		}
		.battles {
			display: none;
		}
	}
</style>
