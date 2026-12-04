<script lang="ts">
	import Tip from '#lib/components/ui/Tip.svelte';
	import MakerLogo from '#lib/components/MakerLogo.svelte';
	import { LANGUAGE_LABEL, genreLabel, systemHref, systemLabel, takeHref } from '#lib/api.ts';
	import WeightsBadge from '#lib/components/WeightsBadge.svelte';

	let { data } = $props();
	const b = $derived(data.brief);
	const m = $derived(b.meta);
	const exps = $derived(data.experiments);
	const constraints = $derived(Object.entries((m.constraints ?? {}) as Record<string, unknown>));
	const fmt = (v: unknown) => (Array.isArray(v) ? v.join(', ') : String(v));
	const dur = (s?: number) => (s == null ? '' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`);
	const vocals: Record<string, string> = { required: 'Vocals', none: 'Instrumental', optional: 'Vocals optional' };
</script>

<svelte:head><title>{b.title} · Briefs · MIB</title></svelte:head>

<div class="wrap page">
	<p class="crumbs mono"><a href="/admin/briefs">Briefs</a> / <a href="/admin/briefs?pool={b.pool}">{data.pool?.title ?? b.pool}</a></p>
	<h1>{b.title}</h1>
	<div class="badges">
		<span class="badge mono">{b.id}</span>
		{#if m.vocals}<span class="badge">{vocals[m.vocals] ?? m.vocals}</span>{/if}
		{#if m.language}<span class="badge">{LANGUAGE_LABEL[m.language] ?? m.language}</span>{/if}
		{#each (m.genres ?? []) as g (g)}<span class="badge">{genreLabel(g)}</span>{/each}
		{#each data.releases as r (r)}<span class="badge badge-ok">{b.pool}@{r}</span>{:else}<span class="badge">Unreleased</span>{/each}
	</div>

	<h2>Prompt</h2>
	<p class="prompt card">{b.prompt}</p>

	{#if m.lyrics}
		<details class="lyrics card">
			<summary>Lyrics <span class="muted">({m.lyrics.trim().split('\n').length} lines)</span></summary>
			<pre>{m.lyrics}</pre>
		</details>
	{/if}

	<dl class="facts">
		{#each constraints as [k, v] (k)}<dt>{k.replaceAll('_', ' ')}</dt><dd>{fmt(v)}</dd>{/each}
		{#if m.author}<dt>Author</dt><dd>{m.author}</dd>{/if}
		{#if m.license}<dt>Licence</dt><dd class="mono">{m.license}</dd>{/if}
		{#if m.source?.url}<dt>Source</dt><dd><a href={m.source.url} rel="external noopener">{m.source.url}</a>{#if m.source.id} <span class="mono muted">#{m.source.id}</span>{/if}</dd>{/if}
		<dt>SHA-256</dt><dd class="mono small">{b.sha256}</dd>
	</dl>

	<h2>Generation</h2>
	{#if exps.length === 0}
		<p class="muted">No experiment uses this brief yet. A brief is generated once its pool is released and a task points at it.</p>
	{/if}
	{#each exps as e (e.id)}
		{@const imported = e.takes.filter((t) => t.status === 'imported').length}
		<section class="exp">
			<div class="exp-head">
				<div>
					<h3>{e.task}</h3>
					<p class="mono muted">
						{e.id} · {e.status}{#if !e.released} · planned (release {e.pool}@{e.release} not frozen yet){/if}
					</p>
				</div>
			</div>
			{#if e.takes.length === 0}
				<p class="muted">Nothing generated yet.</p>
			{:else}
			<div class="table-wrap">
				<table>
					<thead>
						<tr><th>System</th><th class="num">Take</th><th>Status</th><th>Details</th></tr>
					</thead>
					<tbody>
						{#each e.takes as t, i (t.system + t.take)}
							{@const s = data.systems[t.system]}
							{@const first = i === 0 || e.takes[i - 1].system !== t.system}
							{@const more = i + 1 < e.takes.length && e.takes[i + 1].system === t.system}
							<tr class:in-group={more}>
								{#if first}
									<td class="sys" class:last={!e.takes.slice(i + 1).some((x) => x.system !== t.system)} rowspan={e.takes.filter((x) => x.system === t.system).length}>
										<span class="who"><MakerLogo logo={s?.logo} name={s?.provider ?? t.system} size={18} /><a href={systemHref(s, t.system)}>{systemLabel(s, t.system)}</a></span>
										{#if s}<WeightsBadge weights={s.weights} />{/if}
									</td>
								{/if}
								<td class="num mono"><a href={takeHref(b.id, e.id, t.system, t.take)}>{t.take}</a></td>
								<td><a class="st st-{t.status}" href={takeHref(b.id, e.id, t.system, t.take)}><span class="dot"></span>{{ imported: 'Imported', generated: 'Generated, not imported', failed: 'Failed' }[t.status]} <span class="go">→</span></a></td>
								<td>
									<div class="details">
										{#if t.status !== 'failed'}
											<span class="mono muted small">{[dur(t.duration), t.modelVersion, t.votes ? `${t.votes} vote${t.votes === 1 ? '' : 's'}` : ''].filter(Boolean).join(' · ')}</span>
											{#if t.unlistenable}<Tip text="Judges marked this take unlistenable instead of comparing it"><span class="flagged small">⚑ Unlistenable in {t.unlistenable} of {t.votes} votes</span></Tip>{/if}
											{#if t.audioUrl}<audio controls preload="none" src={t.audioUrl}></audio>{/if}
										{:else if t.note}
											<span class="muted small">{t.note}</span>
										{/if}
									</div>
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
			{/if}
			{#if !e.listenable && imported}
				<p class="hint">Audio stays hidden until the experiment closes, so it can't bias the blind votes.</p>
			{/if}
		</section>
	{/each}
</div>

<style>
	.who {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
	.page {
		padding-top: 20px;
		max-width: 1000px;
	}
	.muted {
		color: var(--muted);
	}
	.small {
		font-size: 0.78rem;
	}
	.badges {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 6px 0 20px;
	}
	.badge {
		text-transform: none;
	}
	:global(.badge-ok) {
		color: var(--ok);
		border-color: color-mix(in srgb, var(--ok) 40%, transparent);
	}
	.prompt {
		font-size: 1.05rem;
		line-height: 1.55;
		margin: 0 0 12px;
	}
	.lyrics summary {
		cursor: pointer;
		font-weight: 600;
	}
	.lyrics pre {
		font-family: var(--font-sans);
		white-space: pre-wrap;
		line-height: 1.6;
		margin: 12px 0 0;
		max-height: 520px;
		overflow: auto;
	}
	.facts {
		display: grid;
		grid-template-columns: 140px 1fr;
		gap: 6px 16px;
		margin: 20px 0;
	}
	dt {
		color: var(--muted);
		text-transform: capitalize;
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.exp {
		margin-top: 22px;
	}
	.exp-head {
		display: flex;
		justify-content: space-between;
		align-items: flex-end;
		gap: 12px;
		flex-wrap: wrap;
		margin-bottom: 8px;
	}
	.exp-head h3,
	.exp-head p {
		margin: 0;
	}
	.dot {
		display: inline-block;
		width: 8px;
		height: 8px;
		border-radius: 50%;
		margin-right: 6px;
		border: 1px solid var(--line-strong);
	}
	a.st {
		color: inherit;
		text-decoration: none;
	}
	a.st .go {
		color: var(--muted);
		opacity: 0;
		transition: opacity 0.15s;
	}
	tr:hover a.st .go {
		opacity: 1;
	}
	.st-imported .dot {
		background: var(--ok);
		border-color: var(--ok);
	}
	.st-generated .dot {
		border-color: var(--ok);
	}
	.st-failed .dot {
		background: var(--bad);
		border-color: var(--bad);
	}
	.details {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}
	audio {
		height: 32px;
		max-width: 260px;
	}
	td :global(.badge) {
		margin-left: 4px;
	}
	td.sys {
		vertical-align: top;
		white-space: nowrap;
	}
	/* Between takes of one system the line is faint; between systems it is full. */
	tr.in-group td:not(.sys) {
		border-bottom-style: dashed;
	}
	td.sys.last {
		border-bottom: 0;
	}
	.flagged {
		color: var(--bad);
	}
</style>
