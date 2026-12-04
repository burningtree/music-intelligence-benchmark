<script lang="ts">
	// A time shown relative to now ("2 min ago"), with the exact date and time on hover.
	import { onMount } from 'svelte';

	let { at }: { at: string } = $props();
	let now = $state(Date.now());
	let local = $state(false); // the server's locale and clock until mounted

	onMount(() => {
		local = true;
		now = Date.now();
		const t = setInterval(() => (now = Date.now()), 30_000);
		return () => clearInterval(t);
	});

	const d = $derived(new Date(at));
	const text = $derived.by(() => {
		const s = Math.max(0, Math.round((now - d.getTime()) / 1000));
		if (s < 45) return 'just now';
		const m = Math.round(s / 60);
		if (m < 60) return `${m} min ago`;
		const h = Math.round(m / 60);
		if (h < 24) return `${h} h ago`;
		const days = Math.round(h / 24);
		if (days < 30) return `${days} d ago`;
		const mo = Math.round(days / 30.44);
		return mo < 12 ? `${mo} mo ago` : `${Math.round(days / 365.25)} y ago`;
	});
	const title = $derived(local ? d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : d.toISOString());
</script>

<time datetime={at} {title}>{text}</time>

<style>
	time {
		cursor: help;
		text-decoration: underline dotted color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 3px;
	}
</style>
