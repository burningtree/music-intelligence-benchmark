<script lang="ts">
	// Pick one of a few options shown as cards, each with a line of explanation
	// (Ark UI radio group). Styled by .choice-cards rules in app.css.
	import { RadioGroup } from '@ark-ui/svelte/radio-group';

	let {
		options,
		value,
		label,
		disabled = false,
		name,
		onchange
	}: {
		options: { value: string; label: string; hint?: string }[];
		value: string | null | undefined;
		/** The group's accessible name. */
		label: string;
		disabled?: boolean;
		name?: string;
		onchange: (value: string) => void;
	} = $props();
</script>

<RadioGroup.Root class="choice-cards" value={value ?? null} {disabled} {name} aria-label={label} onValueChange={(d) => d.value && onchange(d.value)}>
	{#each options as o (o.value)}
		<RadioGroup.Item class="choice-card" value={o.value}>
			<RadioGroup.ItemControl />
			<RadioGroup.ItemText>
				<strong>{o.label}</strong>{#if o.hint}<span class="choice-hint">{o.hint}</span>{/if}
			</RadioGroup.ItemText>
			<RadioGroup.ItemHiddenInput />
		</RadioGroup.Item>
	{/each}
</RadioGroup.Root>
