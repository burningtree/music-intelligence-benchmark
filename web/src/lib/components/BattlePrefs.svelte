<script lang="ts">
	import SettingsIcon from '~icons/iconoir/settings';
	import { DEFAULT_PREFS, PREF_GROUPS, isDefault, type BattlePrefs } from '#lib/battlePrefs.ts';

	let {
		prefs,
		disabled = false,
		onchange
	}: { prefs: BattlePrefs; disabled?: boolean; onchange: (next: BattlePrefs) => void } = $props();

	function set(key: keyof BattlePrefs, value: unknown) {
		if (prefs[key] !== value) onchange({ ...prefs, [key]: value } as BattlePrefs);
	}
</script>

<section class="prefs" aria-label="Battle preferences">
	<div class="head">
		<SettingsIcon aria-hidden="true" />
		<span>Battle preferences</span>
	</div>
	<div class="groups">
		{#each PREF_GROUPS as g (g.key)}
			<div class="group">
				<span class="label" id="pref-{g.key}">{g.label}</span>
				<div class="seg" role="radiogroup" aria-labelledby="pref-{g.key}">
					{#each g.options as o (o.value)}
						<button
							role="radio"
							aria-checked={prefs[g.key] === o.value}
							class:on={prefs[g.key] === o.value}
							title={o.title}
							{disabled}
							onclick={() => set(g.key, o.value)}>{o.label}</button
						>
					{/each}
				</div>
			</div>
		{/each}
	</div>
	{#if !isDefault(prefs)}
		<button class="reset" {disabled} onclick={() => onchange({ ...DEFAULT_PREFS })}>Reset</button>
	{/if}
</section>

<style>
	.prefs {
		display: flex;
		align-items: center;
		gap: 10px 20px;
		flex-wrap: wrap;
		padding: 10px 12px 10px 16px;
		margin: 0 0 26px;
		border: 1px solid var(--line);
		border-radius: 14px;
		background: var(--surface);
	}
	.head {
		display: flex;
		align-items: center;
		gap: 7px;
		color: var(--muted);
		font-family: var(--font-mono);
		font-size: 0.72rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}
	.head :global(svg) {
		width: 1.35em;
		height: 1.35em;
	}
	.groups {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 22px;
		flex: 1;
	}
	.group {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}
	.label {
		color: var(--ink-2);
		font-size: 0.88rem;
	}
	.seg {
		display: inline-flex;
		gap: 2px;
		padding: 3px;
		border: 1px solid var(--line);
		border-radius: 999px;
		background: var(--bg);
	}
	.seg button {
		border: 0;
		background: transparent;
		color: var(--ink-2);
		font: inherit;
		font-size: 0.86rem;
		padding: 5px 13px;
		border-radius: 999px;
		cursor: pointer;
	}
	.seg button:hover:not(.on):not(:disabled) {
		background: var(--surface-2);
	}
	.seg button.on {
		background: var(--ink);
		color: var(--bg);
		font-weight: 600;
	}
	.seg button:disabled {
		cursor: default;
	}
	.reset {
		border: 0;
		background: transparent;
		color: var(--muted);
		font: inherit;
		font-size: 0.85rem;
		text-decoration: underline;
		cursor: pointer;
		padding: 4px;
	}
	.reset:hover {
		color: var(--ink);
	}
</style>
