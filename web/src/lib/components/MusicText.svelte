<script lang="ts">
	// Running text with its music terms explained: each known term (see musicTerms.ts) gets a
	// dotted underline and a card on hover, focus or tap: what it is, what to listen for in
	// the song, and where there is one a picture and a short sound example from Wikimedia
	// Commons. Nothing is fetched from Commons until a card opens (picture) or Play is pressed.
	// Written without whitespace around the triggers, so they sit in the text like words.
	import { Portal } from '@ark-ui/svelte/portal';
	import { HoverCard } from '@ark-ui/svelte/hover-card';
	import ArrowIcon from '~icons/iconoir/arrow-up-right';
	import PlayIcon from '~icons/iconoir/play-solid';
	import PauseIcon from '~icons/iconoir/pause-solid';
	import { annotate, audioUrls, filePage, imageUrl, wikiUrl, type CommonsFile, type MusicTerm } from '#lib/musicTerms.ts';
	import { playDemo } from '#lib/demoSound.ts';

	let { text }: { text: string } = $props();
	const segments = $derived(annotate(text));
	/** Which term's card is open. Touch has no hover, so a tap (or Enter) toggles it; a mouse click only opens. */
	let open = $state<number | null>(null);
	let pointer = '';
	function tap(i: number) {
		open = open === i && pointer !== 'mouse' ? null : i;
		pointer = '';
	}

	/** The one example playing (by term title), if any; it stops when its card closes. */
	let stopSound: (() => void) | null = null;
	let playing = $state<string | null>(null);
	function stop() {
		const s = stopSound;
		stopSound = null;
		playing = null;
		s?.();
	}
	function toggle(term: MusicTerm) {
		if (playing === term.title) return stop();
		stop();
		// Hush the songs being judged while the example plays.
		for (const el of document.querySelectorAll<HTMLMediaElement>('audio, video')) el.pause();
		playing = term.title;
		if (term.demo) {
			const s = playDemo(term.demo, () => {
				if (stopSound === s) (stopSound = null), (playing = null);
			});
			stopSound = s;
		} else if (term.audio) playFile(term.audio);
	}
	function playFile(f: CommonsFile) {
		const a = new Audio();
		const urls = audioUrls(f);
		let n = 0;
		a.onerror = () => (++n < urls.length ? ((a.src = urls[n]), a.play().catch(() => {})) : stop());
		a.onended = stop;
		a.src = urls[0];
		stopSound = () => a.pause();
		a.play().catch(() => {});
	}
	$effect(() => {
		if (open === null) stop();
	});
	const credits = (term: { image?: CommonsFile; audio?: CommonsFile }) =>
		[term.image && { label: 'Picture', f: term.image }, term.audio && { label: 'Sound', f: term.audio }].filter((c) => !!c);
</script>

{#each segments as s, i (i)}{#if s.term}{@const term = s.term}<HoverCard.Root lazyMount unmountOnExit open={open === i} openDelay={300} closeDelay={150} positioning={{ placement: 'top', gutter: 10 }} onOpenChange={(d) => (open = d.open ? i : open === i ? null : open)}><HoverCard.Trigger>{#snippet asChild(props)}<button type="button" {...props()} class="term" aria-expanded={open === i} onpointerdown={(e) => (pointer = e.pointerType)} onclick={() => tap(i)}>{s.text}</button>{/snippet}</HoverCard.Trigger><Portal><HoverCard.Positioner><HoverCard.Content class="term-card">
	<div class="tc-head">
		{#if term.image}<img class="tc-img" src={imageUrl(term.image)} alt="" loading="lazy" />{/if}
		<div><strong class="tc-title">{term.title}</strong><p class="tc-text">{term.text}</p></div>
	</div>
	{#if term.listen}<div class="tc-listen"><span class="tc-label">Listen for</span><p>{term.listen}</p></div>{/if}
	<div class="tc-foot">
		{#if term.audio || term.demo}<button type="button" class="tc-play" aria-pressed={playing === term.title} onclick={() => toggle(term)}>{#if playing === term.title}<PauseIcon aria-hidden="true" />Stop{:else}<PlayIcon aria-hidden="true" />{term.demo?.label ?? 'Hear an example'}{/if}</button>{/if}
		<a class="tc-wiki" href={wikiUrl(term)} target="_blank" rel="noopener">Wikipedia<ArrowIcon aria-hidden="true" /></a>
	</div>
	{#if credits(term).length}<p class="tc-credit">{#each credits(term) as c, k (c.label)}{k ? ' · ' : ''}<a href={filePage(c.f)} target="_blank" rel="noopener">{c.label}</a>: {c.f.credit}{/each}</p>{/if}
</HoverCard.Content></HoverCard.Positioner></Portal></HoverCard.Root>{:else}{s.text}{/if}{/each}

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

	/* The card floats above the page: a lighter surface than the panels, a firm edge and a deep shadow. */
	:global(.term-card) {
		--tc-bg: light-dark(#fff, color-mix(in srgb, var(--surface) 88%, var(--ink) 12%));
		display: flex;
		flex-direction: column;
		gap: 10px;
		width: min(360px, calc(100vw - 24px));
		padding: 14px 16px 12px;
		border: 1px solid var(--line-strong);
		border-radius: 14px;
		background: var(--tc-bg);
		color: var(--ink);
		box-shadow:
			0 0 0 1px rgba(0, 0, 0, 0.06),
			0 18px 48px -12px light-dark(rgba(0, 0, 0, 0.28), rgba(0, 0, 0, 0.6));
		font-family: var(--font-sans);
		font-size: 0.86rem;
		font-style: normal;
		line-height: 1.5;
		text-align: left;
		z-index: 50;
	}
	:global(.term-card p) {
		margin: 0;
	}
	:global(.term-card .tc-head) {
		display: flex;
		gap: 12px;
		align-items: flex-start;
	}
	:global(.term-card .tc-img) {
		flex: none;
		width: 72px;
		height: 72px;
		border-radius: 10px;
		object-fit: cover;
		background: var(--surface-2);
	}
	:global(.term-card .tc-title) {
		display: block;
		font-size: 0.98rem;
		margin-bottom: 2px;
	}
	:global(.term-card .tc-text) {
		color: var(--ink-2);
	}
	:global(.term-card .tc-listen) {
		padding: 8px 10px;
		border-radius: 10px;
		background: color-mix(in srgb, var(--signal) 9%, transparent);
		color: var(--ink);
	}
	:global(.term-card .tc-label) {
		display: block;
		font-family: var(--font-mono);
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--signal-ink);
		margin-bottom: 2px;
	}
	:global(.term-card .tc-foot) {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	:global(.term-card .tc-play) {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 5px 12px 5px 9px;
		border: 1px solid var(--line-strong);
		border-radius: 999px;
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-size: 0.8rem;
		cursor: pointer;
	}
	:global(.term-card .tc-play:hover),
	:global(.term-card .tc-play[aria-pressed='true']) {
		border-color: var(--ink);
	}
	:global(.term-card .tc-play svg) {
		width: 13px;
		height: 13px;
	}
	:global(.term-card .tc-wiki) {
		display: inline-flex;
		align-items: center;
		gap: 2px;
		margin-left: auto;
		font-size: 0.76rem;
		color: var(--muted);
		text-decoration: none;
	}
	:global(.term-card .tc-wiki:hover) {
		color: var(--ink);
		text-decoration: underline;
	}
	:global(.term-card .tc-wiki svg) {
		width: 12px;
		height: 12px;
	}
	:global(.term-card .tc-credit) {
		font-size: 0.68rem;
		line-height: 1.4;
		color: var(--muted);
	}
	:global(.term-card .tc-credit a) {
		color: inherit;
	}
	:global(.term-card :focus-visible) {
		outline: 2px solid var(--signal);
		outline-offset: 2px;
	}
</style>
