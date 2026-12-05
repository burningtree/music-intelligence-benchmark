<script lang="ts">
	// Running text with its music terms explained: each known term (see musicTerms.ts) gets a
	// dotted underline and a card on hover, focus or tap, with a link to read more.
	// Written without whitespace around the triggers, so they sit in the text like words.
	import { Portal } from '@ark-ui/svelte/portal';
	import { HoverCard } from '@ark-ui/svelte/hover-card';
	import ArrowIcon from '~icons/iconoir/arrow-up-right';
	import { annotate, wikiUrl } from '#lib/musicTerms.ts';

	let { text }: { text: string } = $props();
	const segments = $derived(annotate(text));
	/** Which term's card is open. Touch has no hover, so a tap (or Enter) toggles it; a mouse click only opens. */
	let open = $state<number | null>(null);
	let pointer = '';
	function tap(i: number) {
		open = open === i && pointer !== 'mouse' ? null : i;
		pointer = '';
	}
</script>

{#each segments as s, i (i)}{#if s.term}{@const term = s.term}<HoverCard.Root lazyMount unmountOnExit open={open === i} openDelay={300} closeDelay={150} positioning={{ placement: 'top' }} onOpenChange={(d) => (open = d.open ? i : open === i ? null : open)}><HoverCard.Trigger>{#snippet asChild(props)}<button type="button" {...props()} class="term" aria-expanded={open === i} onpointerdown={(e) => (pointer = e.pointerType)} onclick={() => tap(i)}>{s.text}</button>{/snippet}</HoverCard.Trigger><Portal><HoverCard.Positioner><HoverCard.Content class="term-card"><strong class="term-title">{term.title}</strong><span class="term-text">{term.text}</span><a class="term-more" href={wikiUrl(term)} target="_blank" rel="noopener">Read more on Wikipedia<ArrowIcon aria-hidden="true" /></a></HoverCard.Content></HoverCard.Positioner></Portal></HoverCard.Root>{:else}{s.text}{/if}{/each}

<style>
	.term {
		all: unset;
		cursor: help;
		text-decoration: underline dotted;
		text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
		text-decoration-thickness: 1.5px;
		text-underline-offset: 0.2em;
		transition: text-decoration-color 0.15s;
	}
	.term:hover,
	.term[aria-expanded='true'] {
		text-decoration-color: var(--signal);
	}
	.term:focus-visible {
		outline: 2px solid var(--signal);
		outline-offset: 2px;
		border-radius: 3px;
	}
	:global(.term-card) {
		display: flex;
		flex-direction: column;
		gap: 6px;
		max-width: min(340px, calc(100vw - 24px));
		padding: 12px 14px;
		border: 1px solid var(--line);
		border-radius: 12px;
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow);
		font-family: var(--font-sans);
		font-size: 0.86rem;
		font-style: normal;
		line-height: 1.5;
		text-align: left;
		z-index: 50;
	}
	:global(.term-card .term-title) {
		font-size: 0.95rem;
	}
	:global(.term-card .term-text) {
		color: var(--ink-2);
	}
	:global(.term-card .term-more) {
		display: inline-flex;
		align-items: center;
		gap: 3px;
		align-self: flex-start;
		font-size: 0.8rem;
		color: var(--signal);
	}
	:global(.term-card .term-more svg) {
		width: 14px;
		height: 14px;
	}
</style>
