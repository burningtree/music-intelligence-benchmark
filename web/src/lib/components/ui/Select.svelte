<script lang="ts">
	// A dropdown (Ark UI select) with a visible label. Styled by the site's
	// [data-scope='select'] rules in app.css.
	import { Portal } from '@ark-ui/svelte/portal';
	import { Select, createListCollection } from '@ark-ui/svelte/select';

	let {
		label,
		value,
		options,
		onchange
	}: {
		label: string;
		value: string;
		options: { value: string; label: string }[];
		onchange: (value: string) => void;
	} = $props();

	const collection = $derived(createListCollection({ items: options }));
</script>

<Select.Root {collection} value={[value]} positioning={{ sameWidth: false }} onValueChange={(d) => d.value[0] != null && onchange(d.value[0])}>
	<Select.Label>{label}</Select.Label>
	<Select.Control>
		<Select.Trigger>
			<Select.ValueText />
			<Select.Indicator>
				<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
			</Select.Indicator>
		</Select.Trigger>
	</Select.Control>
	<Portal>
		<Select.Positioner>
			<Select.Content>
				{#each options as o (o.value)}
					<Select.Item item={o}>
						<Select.ItemText>{o.label}</Select.ItemText>
						<Select.ItemIndicator>✓</Select.ItemIndicator>
					</Select.Item>
				{/each}
			</Select.Content>
		</Select.Positioner>
	</Portal>
	<Select.HiddenSelect />
</Select.Root>
