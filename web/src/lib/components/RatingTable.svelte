<script lang="ts">
	import Tip from '#lib/components/ui/Tip.svelte';
	import type { LeaderboardRow, System } from '#lib/api.ts';
	import MakerLogo from '#lib/components/MakerLogo.svelte';
	import WeightsBadge from '#lib/components/WeightsBadge.svelte';
	import { FIXED_LENGTH, systemHref, systemLabel } from '#lib/api.ts';

	let {
		rows,
		systems,
		limit = 0,
		compact = false
	}: { rows: LeaderboardRow[]; systems: Record<string, System>; limit?: number; compact?: boolean } = $props();

	const rated = $derived(rows.filter((r) => r.rating != null));
	const lo = $derived(Math.min(...rated.map((r) => r.ci_low ?? r.rating!), 900) - 20);
	const hi = $derived(Math.max(...rated.map((r) => r.ci_high ?? r.rating!), 1100) + 20);
	const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
	const shown = $derived(limit ? rows.slice(0, limit) : rows);
</script>

<div class="table-wrap">
	<table class:compact>
		<thead>
			<tr>
				<th class="num">Rank</th>
				<th>System</th>
				{#if !compact}<th>Weights</th>{/if}
				<th class="num">Rating</th>
				<th class="ci">95% interval</th>
				{#if !compact}<th class="num">Win rate</th>{/if}
				<th class="num">Battles</th>
			</tr>
		</thead>
		<tbody>
			{#each shown as r (r.system)}
				{@const s = systems[r.system]}
				<tr>
					<td class="num mono">
						{#if r.rank}{r.rank}{#if !compact && r.rank_low != null && r.rank_low !== r.rank_high}<span class="muted range">
									{r.rank_low}–{r.rank_high}</span
								>{/if}{:else}–{/if}
					</td>
					<td>
						<span class="sys"><MakerLogo logo={s?.logo} name={s?.provider ?? r.system} size={compact ? 18 : 20} /><a href={systemHref(s, r.system)}>{systemLabel(s, r.system)}</a></span>
						{#if compact && s}<WeightsBadge weights={s.weights} />{/if}
						{#if s?.meta?.duration === 'requested'}<Tip text={FIXED_LENGTH}><span class="badge">Fixed length</span></Tip>{/if}
					</td>
					{#if !compact}<td>{#if s}<WeightsBadge weights={s.weights} />{/if}</td>{/if}
					<td class="num mono strong">{r.rating != null ? Math.round(r.rating) : '–'}</td>
					<td class="ci">
						{#if r.rating != null && r.ci_low != null && r.ci_high != null}
							<div class="bar" title="{Math.round(r.ci_low)}–{Math.round(r.ci_high)}">
								<span class="range-bar" style:left="{x(r.ci_low)}%" style:width="{x(r.ci_high) - x(r.ci_low)}%"></span>
								<span class="point" style:left="{x(r.rating)}%"></span>
							</div>
						{/if}
					</td>
					{#if !compact}<td class="num mono">{r.win_rate != null ? Math.round(r.win_rate * 100) + '%' : '–'}</td>{/if}
					<td class="num mono">{r.battles}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.sys {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		margin-right: 4px;
	}
	.muted {
		color: var(--muted);
	}
	.strong {
		font-weight: 600;
		font-size: 0.95rem;
	}
	.range {
		font-size: 0.7rem;
		margin-left: 4px;
	}
	.compact td,
	.compact th {
		padding-top: 7px;
		padding-bottom: 7px;
	}
	td :global(.badge) {
		margin-left: 6px;
	}
	th.ci,
	td.ci {
		width: 30%;
		min-width: 140px;
	}
	.bar {
		position: relative;
		height: 14px;
	}
	.bar::before {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: 6px;
		height: 2px;
		background: var(--surface-2);
	}
	.range-bar {
		position: absolute;
		top: 4px;
		height: 6px;
		border-radius: 999px;
		background: color-mix(in srgb, var(--signal) 35%, transparent);
	}
	.point {
		position: absolute;
		top: 1px;
		width: 12px;
		height: 12px;
		margin-left: -6px;
		border-radius: 50%;
		background: var(--signal);
		border: 2px solid var(--surface);
	}
</style>
