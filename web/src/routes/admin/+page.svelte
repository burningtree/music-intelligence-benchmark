<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import type { AdminBattle, AdminSide } from '#lib/api.ts';

	let { data } = $props();
	const log = $derived(data.log);
	const experiment = $derived(page.url.searchParams.get('experiment') ?? '');
	const shown = $derived(page.url.searchParams.get('state') ?? 'all');
	const older = $derived(page.url.searchParams.has('before'));
	let open = $state<string | null>(null);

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
		Every battle dealt to a listener, newest first, with the systems named. Listeners never see this: in a battle they get
		only the brief's own prompt and lyrics. Open battles wait for their listener's vote; after an hour unanswered they are
		abandoned. Put-back battles (New battle, or changed preferences: the pair may come again), skipped ones (Skip: that pair never comes back to that listener) and abandoned ones count for nothing. Where a service rewrote the request (Suno's expanded style, lyrics a system wrote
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
		<label>
			<span class="mono muted">Experiment</span>
			<select value={experiment} onchange={(e) => filter('experiment', e.currentTarget.value)}>
				<option value="">All</option>
				{#each log.counts as c (c.experiment)}<option value={c.experiment}>{c.experiment}</option>{/each}
			</select>
		</label>
		<label>
			<span class="mono muted">State</span>
			<select value={shown} onchange={(e) => filter('state', e.currentTarget.value)}>
				<option value="all">All</option>
				<option value="voted">Voted</option>
				<option value="open">Open (waiting for a vote)</option>
				<option value="put_back">Put back (New battle or changed preferences)</option>
				<option value="skipped">Skipped (Skip pressed: pair never comes back)</option>
				<option value="abandoned">Abandoned (unanswered over an hour)</option>
			</select>
		</label>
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
						<th>Listener</th>
						<th>Brief</th>
						<th>A</th>
						<th>B</th>
						<th>Vote</th>
						<th class="num">Listened A / B</th>
					</tr>
				</thead>
				<tbody>
					{#each log.battles as b (b.id)}
						<tr class="row" class:open={open === b.id} onclick={() => (open = open === b.id ? null : b.id)}>
							<td class="mono nowrap">{when(b.createdAt)}</td>
							<td><a href="/u/{b.user}" onclick={(e) => e.stopPropagation()}>{b.user}</a></td>
							<td><span class="mono">{b.brief}</span> <span class="muted">{b.briefTitle}</span></td>
							<td class:win={won(b, 'a')}>{b.a.name} <span class="mono muted">t{b.a.take}</span>{#if changed(b.a)}<span class="dot" title="The service changed the request">●</span>{/if}</td>
							<td class:win={won(b, 'b')}>{b.b.name} <span class="mono muted">t{b.b.take}</span>{#if changed(b.b)}<span class="dot" title="The service changed the request">●</span>{/if}</td>
							<td>
								{#if b.choice}<span class="badge">{CHOICE[b.choice] ?? b.choice}</span>
								{:else if b.status === 'skipped'}<span class="muted" title="The listener pressed Skip: counts for nothing, and this pair never comes back to them">skipped</span>
								{:else if b.status === 'put_back'}<span class="muted" title="New battle or changed preferences: counts for nothing; the pair may come again">put back</span>
								{:else if b.status === 'open'}<span class="badge badge-signal" title="Dealt {ago(b.createdAt)} ago; its listener gets it again until they vote">open · {ago(b.createdAt)}</span>
								{:else}<span class="muted" title="Unanswered for over an hour: counts for nothing; the pair may come again">abandoned</span>{/if}
							</td>
							<td class="num mono">{secs(b.listenA)} / {secs(b.listenB)}</td>
						</tr>
						{#if open === b.id}
							<tr class="detail">
								<td colspan="7">
									<div class="meta mono muted">
										{b.experiment} · battle {b.id}{#if b.votedAt} · voted {when(b.votedAt)}{/if}{#if b.reasons.length} · reasons: {b.reasons.join(', ')}{/if}
									</div>
									<div class="cols">
										<section>
											<h3>What voters saw</h3>
											<p class="label mono muted">Prompt</p>
											<p class="text">{b.prompt}</p>
											{#if b.lyrics}
												<p class="label mono muted">Lyrics</p>
												<pre>{b.lyrics}</pre>
											{/if}
										</section>
										{#each [['A', b.a], ['B', b.b]] as const as [label, s] (label)}
											<section class:win={won(b, label === 'A' ? 'a' : 'b')}>
												<h3>{label}: {s.name} <span class="mono muted">t{s.take}</span></h3>
												<p class="mono muted small">{s.model || s.system} · {Math.round(s.durationS)}s</p>
												<audio controls preload="none" src={s.audioUrl}></audio>
												{#if s.used}
													{#if s.used.title}<p class="label mono muted">Title</p><p class="text">{s.used.title}</p>{/if}
													{#if s.used.style}
														<p class="label mono muted">
															Style it used {#if s.used.style_changed}<span class="badge badge-signal">rewritten</span>{:else}<span class="badge">as given</span>{/if}
														</p>
														<p class="text">{s.used.style}</p>
													{/if}
													{#if s.used.lyrics}
														<p class="label mono muted">
															Lyrics it used
															{#if s.used.lyrics_changed === 'written'}<span class="badge">written by the system</span>
															{:else if s.used.lyrics_changed}<span class="badge badge-signal">changed</span>
															{:else}<span class="badge">as given</span>{/if}
														</p>
														<pre>{s.used.lyrics}</pre>
													{/if}
												{:else}
													<p class="muted small">The service reported nothing about what it used.</p>
												{/if}
											</section>
										{/each}
									</div>
								</td>
							</tr>
						{/if}
					{/each}
				</tbody>
			</table>
		</div>
		{#if log.next}<button class="btn btn-sm btn-ghost more" onclick={nextPage}>Older battles</button>{/if}
	{/if}
</div>

<style>
	.page {
		padding-top: 20px;
		max-width: 1200px;
	}
	.muted {
		color: var(--muted);
	}
	.small {
		font-size: 0.85rem;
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
	.filters label {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-size: 0.8rem;
	}
	select {
		font: inherit;
		font-size: 0.9rem;
		padding: 6px 8px;
		border: 1px solid var(--line-strong);
		border-radius: 8px;
		background: var(--surface);
		color: var(--ink);
	}
	.row {
		cursor: pointer;
	}
	.row:hover,
	.row.open {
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
	.detail td {
		background: color-mix(in srgb, var(--ink) 2%, transparent);
	}
	.meta {
		font-size: 0.75rem;
		margin-bottom: 12px;
	}
	.cols {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
		gap: 16px;
	}
	section {
		border: 1px solid var(--line);
		border-radius: 10px;
		padding: 12px 14px;
		background: var(--surface);
		min-width: 0;
	}
	section.win {
		border-color: var(--ok);
	}
	h3 {
		font-size: 1rem;
		margin: 0 0 4px;
	}
	.label {
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		margin: 12px 0 4px;
	}
	.text {
		margin: 0;
		font-size: 0.9rem;
	}
	pre {
		white-space: pre-wrap;
		font-family: var(--font-sans);
		font-size: 0.85rem;
		margin: 0;
		max-height: 260px;
		overflow: auto;
	}
	audio {
		width: 100%;
		margin-top: 6px;
	}
	.more {
		margin-top: 14px;
	}
</style>
