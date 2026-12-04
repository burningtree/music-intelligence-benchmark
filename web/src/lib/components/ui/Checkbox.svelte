<script lang="ts">
	// A checkbox (Ark UI), styled by the site's [data-scope='checkbox'] rules in app.css.
	import { Checkbox } from '@ark-ui/svelte/checkbox';

	let {
		checked = $bindable(false),
		label,
		hideLabel = false,
		disabled = false,
		title,
		hint,
		card = false,
		onchange
	}: {
		checked?: boolean;
		label: string;
		hideLabel?: boolean;
		disabled?: boolean;
		title?: string;
		/** A line of explanation under the label. */
		hint?: string;
		/** Shown as a bordered card, like a ChoiceCards option. */
		card?: boolean;
		onchange?: (checked: boolean) => void;
	} = $props();
</script>

<Checkbox.Root
	class={card ? 'choice-card' : undefined}
	{checked}
	{disabled}
	{title}
	onCheckedChange={(d) => {
		checked = d.checked === true;
		onchange?.(checked);
	}}
>
	<Checkbox.Control>
		<Checkbox.Indicator>
			<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
		</Checkbox.Indicator>
	</Checkbox.Control>
	{#if hint || card}
		<Checkbox.Label><strong>{label}</strong>{#if hint}<span class="choice-hint">{hint}</span>{/if}</Checkbox.Label>
	{:else}
		<Checkbox.Label class={hideLabel ? 'visually-hidden' : ''}>{label}</Checkbox.Label>
	{/if}
	<Checkbox.HiddenInput />
</Checkbox.Root>
