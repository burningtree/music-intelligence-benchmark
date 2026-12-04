<script lang="ts">
	// The leading model families in one benchmark: each family (Suno v6, YuE2…,
	// or a model on its own) by its best-rated model on that benchmark's
	// latest leaderboard. For the homepage hero.
	import type { CatalogEntry } from '#lib/api.ts';
	import MakerLogo from '#lib/components/MakerLogo.svelte';

	let { entries, code, slug, title, votes = 0, limit = 3 }: { entries: CatalogEntry[]; code: string; slug: string; title: string; votes?: number; limit?: number } = $props();

	type Family = { name: string; best: CatalogEntry; rating: number; rank: number | null; members: number };

	const ranked = $derived(entries.filter((e) => e.ratings?.[code]));
	const families = $derived.by(() => {
		const by = new Map<string, Family>();
		for (const e of ranked) {
			const r = e.ratings[code];
			const key = e.meta.series ?? e.name;
			const f = by.get(key);
			if (!f) by.set(key, { name: key, best: e, rating: r.rating, rank: r.rank, members: 1 });
			else {
				f.members++;
				if (r.rating > f.rating) Object.assign(f, { best: e, rating: r.rating, rank: r.rank });
			}
		}
		return [...by.values()].sort((a, b) => b.rating - a.rating).slice(0, limit);
	});
	// Bars compare the families shown: the leader fills the bar, and the scale
	// starts 150 points below the lowest of them, so the gaps stay visible.
	const hi = $derived(Math.max(...families.map((f) => f.rating)));
	const lo = $derived(Math.min(...families.map((f) => f.rating)) - 150);
	const width = (r: number) => `${Math.max(8, ((r - lo) / (hi - lo || 1)) * 100)}%`;
</script>

{#if families.length}
	<aside class="top card" aria-labelledby="top-title">
		<div class="head">
			<p class="eyebrow"><span class="live" aria-hidden="true"></span>{title} · live</p>
			<h2 id="top-title">Leading model families</h2>
		</div>
		<ol>
			{#each families as f, i (f.name)}
				<li class:first={i === 0}>
					<span class="place" aria-label="Place {i + 1}">{i + 1}</span>
					<MakerLogo logo={f.best.logo} name={f.best.vendorName} size={38} />
					<span class="who">
						<a class="name" href={f.members > 1 ? `/catalog?series=${encodeURIComponent(f.name)}` : `/models/${f.best.id}`}>{f.name}</a>
						<span class="sub">
							{#if f.members > 1}best: <a href="/models/{f.best.id}">{f.best.name}</a> · {f.members} models{:else if f.best.name !== f.name}<a
									href="/models/{f.best.id}">{f.best.name}</a> · {f.best.vendorName}{:else}by {f.best.vendorName}{/if}
						</span>
					</span>
					<span class="score">
						<span class="rating mono">{Math.round(f.rating)}</span>
						<span class="bar" aria-hidden="true"><span style:width={width(f.rating)}></span></span>
					</span>
				</li>
			{/each}
		</ol>
		<p class="foot">
			<span>Best model per family{votes ? ` · ${votes.toLocaleString('en')} votes` : ''}</span>
			<a href="/benchmarks/{slug}">Full leaderboard →</a>
		</p>
	</aside>
{/if}

<style>
	.top {
		padding: 22px 22px 16px;
		background:
			radial-gradient(120% 80% at 100% 0%, color-mix(in srgb, var(--signal) 14%, transparent), transparent 60%),
			var(--surface);
		border-color: color-mix(in srgb, var(--signal) 22%, var(--line));
	}
	.head .eyebrow {
		display: flex;
		align-items: center;
		gap: 8px;
		margin: 0 0 4px;
	}
	.live {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--signal);
		box-shadow: 0 0 0 0 color-mix(in srgb, var(--signal) 60%, transparent);
		animation: pulse 2.4s ease-out infinite;
	}
	@keyframes pulse {
		70% {
			box-shadow: 0 0 0 7px transparent;
		}
		100% {
			box-shadow: 0 0 0 0 transparent;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.live {
			animation: none;
		}
	}
	h2 {
		margin: 0 0 14px;
		font-size: 1.6rem;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	li {
		display: grid;
		grid-template-columns: 26px 38px 1fr minmax(92px, 34%);
		gap: 12px;
		align-items: center;
		padding: 12px 0;
		border-top: 1px solid var(--line);
	}
	.place {
		font-family: var(--font-serif);
		font-size: 1.9rem;
		line-height: 1;
		color: var(--muted);
		text-align: center;
	}
	.first .place {
		color: var(--signal-ink);
	}
	.who {
		min-width: 0;
	}
	.name {
		display: block;
		font-weight: 600;
		color: var(--ink);
		text-decoration: none;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.name:hover {
		text-decoration: underline;
	}
	.sub {
		display: block;
		font-size: 0.78rem;
		color: var(--muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.sub a {
		color: inherit;
	}
	.score {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 6px;
	}
	.rating {
		font-size: 1.15rem;
		font-weight: 600;
		line-height: 1;
	}
	.bar {
		width: 100%;
		height: 5px;
		border-radius: 3px;
		background: color-mix(in srgb, var(--ink) 10%, transparent);
		overflow: hidden;
	}
	.bar span {
		display: block;
		height: 100%;
		border-radius: 3px;
		background: linear-gradient(90deg, color-mix(in srgb, var(--signal) 45%, transparent), var(--signal));
	}
	.foot {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		margin: 6px 0 0;
		padding-top: 12px;
		border-top: 1px solid var(--line);
		font-size: 0.8rem;
		color: var(--muted);
	}
	.foot a {
		color: var(--ink-2);
		text-decoration: none;
		white-space: nowrap;
	}
	.foot a:hover {
		color: var(--signal-ink);
	}
	@media (max-width: 520px) {
		.top {
			padding: 18px 16px 14px;
		}
		li {
			grid-template-columns: 20px 32px 1fr 64px;
			gap: 10px;
		}
		.place {
			font-size: 1.5rem;
		}
	}
</style>
