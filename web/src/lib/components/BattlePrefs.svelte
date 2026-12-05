<script lang="ts">
	import SettingsIcon from '~icons/iconoir/settings';
	import { SegmentGroup } from '@ark-ui/svelte/segment-group';
	import { ToggleGroup } from '@ark-ui/svelte/toggle-group';
	import { DEFAULT_PREFS, PREF_GROUPS, isDefault, liveTasks, type BattlePrefs, type Category } from '#lib/battlePrefs.ts';

	let {
		prefs,
		categories = [],
		disabled = false,
		onchange
	}: { prefs: BattlePrefs; categories?: Category[]; disabled?: boolean; onchange: (next: BattlePrefs) => void } = $props();

	/** Every category is on unless the judge narrowed them down. */
	const picked = $derived.by(() => {
		const live = liveTasks(prefs, categories);
		return live.length ? live : categories.map((c) => c.id);
	});
	/** Short enough for one row: "Native instrumental" → "Instrumental". */
	const short = (title: string) => title.replace(/^Native /, '').replace(/^./, (c) => c.toUpperCase());
	/** What the toggles show; kept in step with the preferences (Ark keeps its own copy otherwise). */
	let shown = $state<string[]>([]);
	$effect(() => {
		shown = picked;
	});
	/** Turning the last one off turns them all back on: there is always something to hear. */
	function setTasks(value: string[]) {
		const tasks = value.length === 0 || value.length === categories.length ? [] : value;
		if (!tasks.length) shown = categories.map((c) => c.id);
		onchange({ ...prefs, tasks });
	}

	function set(key: keyof BattlePrefs, value: unknown) {
		if (prefs[key] !== value) onchange({ ...prefs, [key]: value } as BattlePrefs);
	}
</script>

<section class="prefs" aria-label="Battle preferences">
	<span class="head" title="Battle preferences"><SettingsIcon aria-hidden="true" /><span class="sr-only">Battle preferences</span></span>
	<div class="groups">
		{#if categories.length > 1}
			<div class="group">
				<span class="label" id="pref-tasks">Categories</span>
				<ToggleGroup.Root class="cats" multiple bind:value={shown} {disabled} aria-labelledby="pref-tasks" onValueChange={(d) => setTasks(d.value)}>
					{#each categories as c (c.id)}
						<ToggleGroup.Item value={c.id} title={c.title}>{short(c.title)}</ToggleGroup.Item>
					{/each}
				</ToggleGroup.Root>
			</div>
		{/if}
		{#each PREF_GROUPS as g (g.key)}
			<div class="group">
				<span class="label" id="pref-{g.key}">{g.label}</span>
				<SegmentGroup.Root
					class="seg"
					orientation="horizontal"
					value={String(prefs[g.key])}
					{disabled}
					aria-labelledby="pref-{g.key}"
					onValueChange={(d) => {
						const o = g.options.find((x) => String(x.value) === d.value);
						if (o) set(g.key, o.value);
					}}
				>
					{#each g.options as o (o.value)}
						<SegmentGroup.Item value={String(o.value)} title={o.title}>
							<SegmentGroup.ItemText>{o.label}</SegmentGroup.ItemText>
							<SegmentGroup.ItemHiddenInput />
						</SegmentGroup.Item>
					{/each}
				</SegmentGroup.Root>
			</div>
		{/each}
		{#if !isDefault(prefs, categories)}
			<button class="reset" {disabled} onclick={() => onchange({ ...DEFAULT_PREFS })}>Reset</button>
		{/if}
	</div>
</section>

<style>
	.prefs {
		display: flex;
		align-items: center;
		gap: 6px 14px;
		flex-wrap: wrap;
		padding: 5px 8px 5px 12px;
		margin: 0 0 22px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: var(--surface);
		font-size: 0.8rem;
	}
	.head {
		display: flex;
		color: var(--muted);
	}
	.head :global(svg) {
		width: 16px;
		height: 16px;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.groups {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 16px;
		flex: 1;
	}
	.group {
		display: flex;
		align-items: center;
		gap: 7px;
	}
	.label {
		color: var(--muted);
	}
	.group :global(.seg) {
		display: inline-flex;
		gap: 2px;
		padding: 2px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: var(--bg);
	}
	.group :global([data-part='item']) {
		color: var(--ink-2);
		font-size: 0.8rem;
		padding: 2px 10px;
		border-radius: 999px;
		cursor: pointer;
	}
	.group :global([data-part='item'][data-hover]:not([data-state='checked']):not([data-disabled])) {
		background: var(--surface-2);
	}
	.group :global([data-part='item'][data-state='checked']) {
		background: var(--ink);
		color: var(--bg);
		font-weight: 600;
	}
	.group :global([data-part='item'][data-focus-visible]) {
		outline: 2px solid var(--signal);
		outline-offset: 1px;
	}
	.group :global([data-part='item'][data-disabled]) {
		cursor: default;
	}
	/* Categories: several can be on at once, drawn like the switch beside them. */
	.group :global(.cats) {
		display: inline-flex;
		flex-wrap: nowrap;
		white-space: nowrap;
		gap: 2px;
		padding: 2px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: var(--bg);
	}
	@media (max-width: 560px) {
		.prefs {
			border-radius: 14px;
			gap: 6px 10px;
		}
		/* The controls speak for themselves; the labels still name them for screen readers. */
		.label,
		.head {
			display: none;
		}
		.groups {
			gap: 6px;
		}
		.group :global([data-part='item']) {
			padding: 2px 8px;
		}
	}
	.group :global(.cats [data-part='item']) {
		border: 0;
		background: transparent;
		line-height: inherit;
	}
	.group :global(.cats [data-part='item'][data-state='on']) {
		background: var(--ink);
		color: var(--bg);
		font-weight: 600;
	}
	.reset {
		margin-left: auto;
		border: 0;
		background: transparent;
		color: var(--muted);
		font: inherit;
		font-size: 0.8rem;
		text-decoration: underline;
		cursor: pointer;
		padding: 4px;
	}
	.reset:hover {
		color: var(--ink);
	}
</style>
