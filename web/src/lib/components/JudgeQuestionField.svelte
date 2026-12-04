<script lang="ts">
	// One question of the judge questionnaire as a row of chips: pick one, or
	// several where the question allows; picking a chosen one again clears it.
	import type { JudgeQuestion } from '#lib/api.ts';

	let { question, value = $bindable() }: { question: JudgeQuestion; value: string | string[] | undefined } = $props();

	const chosen = (id: string) => (Array.isArray(value) ? value.includes(id) : value === id);

	function toggle(id: string) {
		if (!question.multi) {
			value = value === id ? undefined : id;
			return;
		}
		const now = Array.isArray(value) ? value : [];
		const next = now.includes(id) ? now.filter((x) => x !== id) : [...now, id];
		value = next.length ? next : undefined;
	}
</script>

<fieldset>
	<legend>{question.title}{#if question.multi}<span class="hint">{' · pick any'}</span>{/if}</legend>
	<div class="chips">
		{#each question.options as o (o.id)}
			<button type="button" class="chip" class:on={chosen(o.id)} aria-pressed={chosen(o.id)} onclick={() => toggle(o.id)}>
				{o.label}
			</button>
		{/each}
	</div>
</fieldset>

<style>
	fieldset {
		border: 0;
		padding: 0;
		margin: 0;
		min-width: 0;
	}
	legend {
		padding: 0;
		margin-bottom: 12px;
		font-weight: 600;
		font-size: 1.05rem;
	}
	.hint {
		font-weight: 400;
		color: var(--muted);
		font-size: 0.85rem;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.chip {
		font: inherit;
		font-size: 0.92rem;
		padding: 7px 14px;
		border-radius: 999px;
		border: 1px solid var(--line);
		background: var(--surface);
		color: var(--ink);
		cursor: pointer;
		transition:
			background 0.15s,
			border-color 0.15s;
	}
	.chip:hover {
		border-color: color-mix(in srgb, var(--signal) 60%, var(--line));
	}
	.chip.on {
		background: color-mix(in srgb, var(--signal) 16%, var(--surface));
		border-color: var(--signal);
		color: var(--ink);
	}
</style>
