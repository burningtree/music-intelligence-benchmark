<script lang="ts">
	// An on/off switch (Ark UI), styled by the site's [data-scope='switch'] rules in app.css.
	import { Switch } from '@ark-ui/svelte/switch';

	let { checked = $bindable(false), label, disabled = false }: { checked?: boolean; label: string; disabled?: boolean } = $props();
</script>

<Switch.Root {checked} {disabled} onCheckedChange={(d) => (checked = d.checked)}>
	<Switch.Control><Switch.Thumb /></Switch.Control>
	<Switch.Label>{label}</Switch.Label>
	<Switch.HiddenInput />
</Switch.Root>
