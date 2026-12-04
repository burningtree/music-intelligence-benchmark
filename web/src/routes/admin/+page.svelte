<script lang="ts">
	import Tip from '#lib/components/ui/Tip.svelte';
	import Select from '#lib/components/ui/Select.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { adminBattleHref, type AdminBattle, type AdminSide } from '#lib/api.ts';

	let { data } = $props();
	const log = $derived(data.log);
	const experiment = $derived(page.url.searchParams.get('experiment') ?? '');
	const shown = $derived(page.url.searchParams.get('state') ?? 'all');
	const older = $derived(page.url.searchParams.has('before'));

	const CHOICE: Record<string, string> = { a: 'A better', b: 'B better', tie: 'Tie', both_bad: 'Both bad' };

	function filter(key: string, value: string) {
		const q = new URLSearchParams(page.url.search);
		if (value && value !== 'all') q.set(key, value);
		else q.delete(key);
		q.delete('before');
		goto(`/admin?${q}`, { replaceState: true });
	}
	function nextPage() {
		const q = new URLSearchParams(page.url.search);
		q.set('before', log.next!);
		goto(`/admin?${q}`);
	}
	const when = (t: string) => new Date(t).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' });
	const secs = (s: number | null) => (s == null ? '–' : `${Math.round(s)}s`);
	const won = (b: AdminBattle, side: 'a' | 'b') => b.choice === side;
	const changed = (s: AdminSide) => !!(s.used && (s.used.style_changed || s.used.lyrics_changed));
	const total = $derived(log.counts.reduce((n, c) => n + c.total, 0));
	const voted = $derived(log.counts.reduce((n, c) => n + c.voted, 0));
	const openNow = $derived(log.counts.reduce((n, c) => n + c.open, 0));
	const skipped = $derived(log.counts.reduce((n, c) => n + c.skipped, 0));
	const putBack = $derived(log.counts.reduce((n, c) => n + c.putBack, 0));
	const abandoned = $derived(log.counts.reduce((n, c) => n + c.abandoned, 0));
	const ago = (t: string) => {
		const m = Math.round((Date.now() - new Date(t).getTime()) / 60000);
		return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d`;
	};
</script>

<svelte:head><title>Admin · Battle log · MIB</title></svelte:head>

<div class="wrap page">
	<h1>Battle log</h1>
	<p class="lede">
		Every battle dealt to a judge, newest first, with the systems named. Judges never see this: in a battle they get
		only the brief's own prompt and lyrics. Open battles wait for their judge's vote; after an hour unanswered they are
		abandoned. Put-back battles (New battle, or changed preferences: the pair may come again), skipped ones (Skip: that pair never comes back to that judge) and abandoned ones count for nothing. Where a service rewrote the request (Suno's expanded style, lyrics a system wrote
		itself), the details show what it actually used.
	</p>

	<div class="stats">
		<div class="card stat"><span class="n">{total}</span><span class="mono muted">battles</span></div>
		<div class="card stat"><span class="n">{voted}</span><span class="mono muted">voted</span></div>
		<div class="card stat"><span class="n">{openNow}</span><span class="mono muted">open now</span></div>
		<div class="card stat"><span class="n">{putBack}</span><span class="mono muted">put back</span></div>
		<div class="card stat"><span class="n">{skipped}</span><span class="mono muted">skipped</span></div>
		<div class="card stat"><span class="n">{abandoned}</span><span class="mono muted">abandoned</span></div>
		{#each log.counts as c (c.experiment)}
			<div class="card stat exp">
				<span class="mono">{c.experiment}</span>
				<span class="muted">{c.voted} / {c.total} voted · {c.open} open · {c.putBack} put back · {c.skipped} skipped · {c.abandoned} abandoned · {c.voters} voter{c.voters === 1 ? '' : 's'}</span>
			</div>
		{/each}
	</div>

	<div class="filters">
		<Select
			label="Experiment"
			value={experiment}
			options={[{ value: '', label: 'All' }, ...log.counts.map((c) => ({ value: c.experiment, label: c.experiment }))]}
			onchange={(v) => filter('experiment', v)}
		/>
		<Select
			label="State"
			value={shown}
			options={[
				{ value: 'all', label: 'All' },
				{ value: 'voted', label: 'Voted' },
				{ value: 'open', label: 'Open (waiting for a vote)' },
				{ value: 'put_back', label: 'Put back (New battle or changed preferences)' },
				{ value: 'skipped', label: 'Skipped (Skip pressed: pair never comes back)' },
				{ value: 'abandoned', label: 'Abandoned (unanswered over an hour)' }
			]}
			onchange={(v) => filter('state', v)}
		/>
		{#if older}<a class="btn btn-sm btn-ghost" href="/admin?{new URLSearchParams([...page.url.searchParams].filter(([k]) => k !== 'before'))}">Newest</a>{/if}
	</div>

	{#if log.battles.length === 0}
		<div class="notice"><p>No battles{experiment || shown !== 'all' ? ' match these filters' : ' yet'}.</p></div>
	{:else}
		<div class="table-wrap">
			<table>
				<thead>
					<tr>
						<th>Dealt</th>
						<th>Judge</th>
						<th>Brief</th>
						<th>A</th>
						<th>B</th>
						<th>Vote</th>
						<th class="num">Listened A / B</th>
					</tr>
				</thead>
				<tbody>
					{#each log.battles as b (b.id)}
						<tr class="row" onclick={() => goto(adminBattleHref(b.id))}>
							<td class="mono nowrap"><a href={adminBattleHref(b.id)}>{when(b.createdAt)}</a></td>
							<td>
								<a href="/u/{b.user}" onclick={(e) => e.stopPropagation()}>{b.user}</a>{#if b.userKind === 'service'}<Tip text="An AI judge: a model voting through an agent"><span class="badge ai">AI</span></Tip>{/if}{#if b.userKind === 'guest'}<Tip text="A guest without an account: the vote is kept but never rated"><span class="badge ai">Guest</span></Tip>{/if}{#if b.comment}<span class="has-comment" title={b.comment} aria-label="Has a comment">💬</span>{/if}
							</td>
							<td><span class="mono">{b.brief}</span> <span class="muted">{b.briefTitle}</span></td>
							<td class:win={won(b, 'a')}>{b.a.name} <span class="mono muted">t{b.a.take}</span>{#if changed(b.a)}<Tip text="The service changed the request"><span class="dot">●</span></Tip>{/if}</td>
							<td class:win={won(b, 'b')}>{b.b.name} <span class="mono muted">t{b.b.take}</span>{#if changed(b.b)}<Tip text="The service changed the request"><span class="dot">●</span></Tip>{/if}</td>
							<td>
								{#if b.choice}<span class="badge">{CHOICE[b.choice] ?? b.choice}</span>
								{:else if b.status === 'skipped'}<Tip text="The judge pressed Skip: counts for nothing, and this pair never comes back to them"><span class="muted">skipped</span></Tip>
								{:else if b.status === 'put_back'}<Tip text="New battle or changed preferences: counts for nothing; the pair may come again"><span class="muted">put back</span></Tip>
								{:else if b.status === 'open'}<Tip text="Dealt {ago(b.createdAt)} ago; its judge gets it again until they vote"><span class="badge badge-signal">open · {ago(b.createdAt)}</span></Tip>
								{:else}<Tip text="Unanswered for over an hour: counts for nothing; the pair may come again"><span class="muted">abandoned</span></Tip>{/if}
							</td>
							<td class="num mono">{secs(b.listenA)} / {secs(b.listenB)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if log.next}<button class="btn btn-sm btn-ghost more" onclick={nextPage}>Older battles</button>{/if}
	{/if}
</div>

<style>
	.badge.ai {
		margin-left: 6px;
		padding: 1px 6px;
	}
	.has-comment {
		margin-left: 6px;
		font-size: 0.8rem;
	}
	.page {
		padding-top: 20px;
		max-width: 1200px;
	}
	.muted {
		color: var(--muted);
	}
	.stats {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin: 22px 0;
	}
	.stat {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 12px 16px;
		min-width: 110px;
	}
	.stat .n {
		font-size: 1.6rem;
		font-variant-numeric: tabular-nums;
	}
	.stat.exp {
		justify-content: center;
		font-size: 0.85rem;
	}
	.filters {
		display: flex;
		gap: 16px;
		align-items: end;
		flex-wrap: wrap;
		margin-bottom: 14px;
	}
	.row {
		cursor: pointer;
	}
	.row:hover {
		background: color-mix(in srgb, var(--ink) 4%, transparent);
	}
	.nowrap {
		white-space: nowrap;
		font-size: 0.8rem;
	}
	td.win {
		font-weight: 600;
	}
	.dot {
		color: var(--signal);
		font-size: 0.6rem;
		margin-left: 6px;
		vertical-align: middle;
	}
	.more {
		margin-top: 14px;
	}
</style>
