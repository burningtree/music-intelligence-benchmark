<script lang="ts">
	// One listener's own rankings, one per benchmark: which systems won their
	// battles. Only that person's taste: no rating model, no uncertainty.
	import type { TasteBoard } from '#lib/api.ts';
	import WeightsBadge from '#lib/components/WeightsBadge.svelte';

	let {
		boards,
		/** Show each benchmark's name (off when there is only the one in view). */
		titles = true,
		/** Rows shown before "Show all". */
		limit = 8,
		/** Whose votes these are, for the empty state ("you" or "@name"). */
		who = 'you'
	}: { boards: TasteBoard[]; titles?: boolean; limit?: number; who?: string } = $props();

	let open = $state<Record<string, boolean>>({});
	const pct = (x: number) => `${Math.round(x * 100)}%`;
</script>

{#if boards.length === 0}
	<p class="muted">No votes yet: once {who} vote{who === 'you' ? '' : 's'}, the systems {who === 'you' ? 'you' : 'they'} prefer show up here.</p>
{/if}
{#each boards as b (b.family)}
	<section class="board">
		{#if titles}
			<h3><a href="/benchmarks/{b.slug}">{b.title}</a> <span class="mono muted">{b.votes} vote{b.votes === 1 ? '' : 's'}</span></h3>
		{/if}
		<div class="table-wrap">
			<table>
				<thead>
					<tr>
						<th class="num">#</th>
						<th>System</th>
						<th>Won</th>
						<th class="num" title="Wins – ties – losses (both bad counts as a loss for both)">W–T–L</th>
					</tr>
				</thead>
				<tbody>
					{#each open[b.family] ? b.systems : b.systems.slice(0, limit) as p, i (p.system)}
						<tr>
							<td class="num mono">{i + 1}</td>
							<td><span class="name">{p.name}</span> <WeightsBadge weights={p.weights} /></td>
							<td class="share">
								<span class="bar" aria-hidden="true"><span style:width={pct(p.score)}></span></span>
								<span class="mono">{pct(p.score)}</span>
							</td>
							<td class="num mono" title="{p.battles} battle{p.battles === 1 ? '' : 's'}">{p.wins}–{p.ties}–{p.losses + p.bothBad}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if b.systems.length > limit}
			<button class="link" onclick={() => (open[b.family] = !open[b.family])}>
				{open[b.family] ? 'Show fewer' : `Show all ${b.systems.length}`}
			</button>
		{/if}
	</section>
{/each}

<style>
	.board + .board {
		margin-top: 22px;
	}
	h3 {
		font-size: 1.05rem;
		margin: 0 0 8px;
		display: flex;
		gap: 10px;
		align-items: baseline;
	}
	h3 a {
		text-decoration: none;
	}
	.muted {
		color: var(--muted);
	}
	.name {
		font-weight: 500;
	}
	.share {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 150px;
	}
	.bar {
		flex: 1;
		max-width: 120px;
		height: 6px;
		border-radius: 999px;
		background: color-mix(in srgb, var(--ink) 10%, transparent);
		overflow: hidden;
	}
	.bar span {
		display: block;
		height: 100%;
		border-radius: 999px;
		background: var(--signal);
	}
	.link {
		margin-top: 8px;
		background: none;
		border: 0;
		padding: 0;
		color: var(--ink-2);
		text-decoration: underline;
		cursor: pointer;
		font: inherit;
		font-size: 0.9rem;
	}
</style>
