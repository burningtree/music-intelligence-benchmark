<script lang="ts">
	import { ToggleGroup } from '@ark-ui/svelte/toggle-group';
	import { page } from '$app/state';
	import { replaceState } from '$app/navigation';
	import { untrack } from 'svelte';
	import { LANGUAGE_LABEL, genreLabel, type BriefSummary, type BriefTask } from '#lib/api.ts';

	let { data } = $props();

	const tasks = $derived(data.tasks);
	const pools = $derived(data.pools);

	// All briefs by default; a chip narrows to one task's briefs.
	let taskId = $state(page.url.searchParams.get('task') ?? '');
	const task = $derived(tasks.find((t) => t.id === taskId));

	const SUPPLIED: Record<string, string> = {
		prompt: 'prompt', lyrics: 'lyrics', title: 'title', language: 'language', vocals: 'vocals', genres: 'genres', duration_s: 'length'
	};

	/** A task uses exactly its brief release, or the whole pool before it is released. */
	const released = (t: BriefTask) => !!pools.find((p) => p.id === t.pool)?.releases.some((r) => r.version === t.release);
	const briefsOf = (t: BriefTask) =>
		data.briefs.filter((b) => b.pool === t.pool && (!released(t) || b.releases.includes(t.release)));
	const taskOf = (b: BriefSummary) => tasks.find((t) => t.pool === b.pool);

	// In the order of the chips: briefs of the first task first, then by id.
	const rank = (b: BriefSummary) => {
		const i = tasks.findIndex((t) => t.pool === b.pool);
		return i < 0 ? tasks.length : i;
	};
	const shown = $derived(task ? briefsOf(task) : [...data.briefs].sort((a, b) => rank(a) - rank(b) || a.id.localeCompare(b.id)));
	/** Takes and systems over every experiment the brief is in (usually one). */
	const takes = (b: BriefSummary) =>
		Object.values(b.coverage).reduce(
			(t, c) => ({ imported: t.imported + c.imported, failed: t.failed + c.failed, systems: t.systems + c.systems, planned: t.planned + c.planned }),
			{ imported: 0, failed: 0, systems: 0, planned: 0 }
		);
	const pool = $derived(task && pools.find((p) => p.id === task.pool));

	// Keep the chip in the address so a view can be shared.
	$effect(() => {
		const search = taskId ? `?task=${taskId}` : '';
		untrack(() => {
			if (search !== location.search) replaceState(location.pathname + search, {});
		});
	});
</script>

<svelte:head><title>Briefs · MIB</title></svelte:head>

<div class="wrap page">
	<p class="eyebrow">Briefs</p>
	<h1>Brief explorer</h1>
	<p class="lede">Every prompt the systems are asked to answer.</p>

	<ToggleGroup.Root class="chips" aria-label="Type of brief" value={[taskId || 'all']} onValueChange={(d) => d.value[0] && (taskId = d.value[0] === 'all' ? '' : d.value[0])}>
		<ToggleGroup.Item value="all">All <span class="n">{data.briefs.length}</span></ToggleGroup.Item>
		{#each tasks as t (t.id)}
			<ToggleGroup.Item value={t.id}>{t.title} <span class="n">{briefsOf(t).length}</span></ToggleGroup.Item>
		{/each}
	</ToggleGroup.Root>

	{#if task}
		<div class="details">
			<p class="mono">
				{task.pool}@{task.release}{released(task) ? '' : ' (draft, not released yet)'} · systems get {task.supplied
					.map((f) => SUPPLIED[f] ?? f)
					.join(' + ')}
			</p>
			{#if pool?.description}<p class="muted">{pool.description}</p>{/if}
		</div>
	{/if}

	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th>Brief</th>
					{#if !task}<th>Type</th>{/if}
					<th>Language</th>
					<th>Genres</th>
					<th class="num">Takes</th>
				</tr>
			</thead>
			<tbody>
				{#each shown as b (b.id)}
					<tr>
						<td class="brief">
							<a href="/admin/briefs/{b.id}"><strong>{b.title}</strong></a>
							<span class="mono muted id">{b.id}</span>
							<p class="prompt">{b.prompt}</p>
						</td>
						{#if !task}<td class="type">{taskOf(b)?.title ?? b.pool}</td>{/if}
						<td>{b.language ? (LANGUAGE_LABEL[b.language] ?? b.language) : b.vocals === 'none' ? 'Instrumental' : '–'}</td>
						<td class="genres">{b.genres.map(genreLabel).join(', ')}</td>
						<td class="num takes">
							{#if Object.keys(b.coverage).length}
								{@const t = takes(b)}
								<span class:none={!t.imported}>{t.imported} {t.imported === 1 ? 'take' : 'takes'}</span>
								<span class="muted small">{t.systems} of {t.planned} systems{#if t.failed} · {t.failed} failed{/if}</span>
							{:else}
								<span class="muted small">no experiment</span>
							{/if}
						</td>
					</tr>
				{:else}
					<tr><td colspan="5" class="muted">No briefs.</td></tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

<style>
	.page {
		padding-top: 20px;
		max-width: 1160px;
	}
	.muted {
		color: var(--muted);
	}
	.wrap :global(.chips) {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 26px 0 14px;
	}
	.wrap :global(.chips [data-part='item']) {
		font: inherit;
		font-size: 0.9rem;
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--ink);
		border-radius: 999px;
		padding: 6px 12px;
		cursor: pointer;
	}
	.wrap :global(.chips [data-part='item']:hover) {
		border-color: var(--line-strong);
	}
	.wrap :global(.chips [data-part='item'][data-state='on']) {
		border-color: var(--ink);
		background: var(--ink);
		color: var(--bg);
	}
	.n {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		opacity: 0.7;
		margin-left: 4px;
	}
	.details {
		margin: 0 0 16px;
		max-width: 80ch;
	}
	.details p {
		margin: 0 0 6px;
		font-size: 0.9rem;
	}
	.brief {
		max-width: 560px;
	}
	.brief a {
		text-decoration: none;
	}
	.id {
		font-size: 0.72rem;
		margin-left: 6px;
	}
	.prompt {
		margin: 4px 0 0;
		color: var(--muted);
		font-size: 0.85rem;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.type {
		white-space: nowrap;
		font-size: 0.9rem;
	}
	.takes {
		white-space: nowrap;
	}
	.takes span {
		display: block;
	}
	.takes .none {
		color: var(--muted);
	}
	.small {
		font-size: 0.78rem;
	}
	.genres {
		font-size: 0.85rem;
		max-width: 200px;
	}
</style>
