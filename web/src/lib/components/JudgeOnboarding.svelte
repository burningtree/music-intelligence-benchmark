<script lang="ts">
	// "Get to know your ears": the judge questionnaire, one question per step,
	// offered once after signing up. Every question is optional; each first
	// answer earns its achievement (and its XP shows in the header right away).
	// Finishing or closing it marks it done; answers can be changed in Settings.
	import { invalidate } from '$app/navigation';
	import { api, type JudgeAnswers, type JudgeProfile } from '#lib/api.ts';
	import { announce } from '#lib/achievements.svelte.ts';
	import JudgeQuestionField from '#lib/components/JudgeQuestionField.svelte';

	let { onclose }: { onclose: () => void } = $props();

	let profile = $state<JudgeProfile | null>(null);
	let answers = $state<JudgeAnswers>({});
	/** Show the answers on the public profile; private unless the judge turns it on. */
	let isPublic = $state(false);
	let step = $state(0);
	let busy = $state(false);
	let error = $state<string | null>(null);
	let box: HTMLElement | undefined = $state();

	$effect(() => {
		api<JudgeProfile>('/me/profile')
			.then((p) => {
				profile = p;
				answers = { ...p.answers };
				isPublic = p.public;
			})
			.catch(() => onclose());
	});
	// Not a native modal <dialog>: its top layer would hide the XP burst that each answer sets off.
	$effect(() => {
		box?.focus();
	});

	const questions = $derived(profile?.questions ?? []);
	const q = $derived(questions[step]);
	const answered = $derived(questions.filter((x) => answers[x.id] !== undefined).length);

	async function save(done: boolean) {
		busy = true;
		error = null;
		try {
			const clean = Object.fromEntries(Object.entries(answers).filter(([, v]) => v !== undefined));
			const p = await api<JudgeProfile>('/me/profile', { method: 'PUT', json: { answers: clean, done, public: isPublic } });
			announce(p.earned);
			if (p.earned?.length || done) await invalidate('app:me');
			return true;
		} catch {
			error = 'Your answers could not be saved. Try again?';
			return false;
		} finally {
			busy = false;
		}
	}

	async function next() {
		if (!(await save(false))) return;
		if (step < questions.length - 1) step += 1;
		else if (await save(true)) close();
	}

	/** Closing (Later, Esc or the backdrop) keeps what was answered and stops offering it. */
	async function later() {
		await save(true);
		close();
	}

	function close() {
		onclose();
	}
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && !busy && later()} />

<div class="backdrop" aria-hidden="true"></div>
<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="onb-title" tabindex="-1" bind:this={box}>
	{#if profile && q}
		<div class="head">
			<p class="eyebrow">Welcome, judge</p>
			<h2 id="onb-title">Get to know your ears</h2>
			<p class="muted">
				Four quick questions, all optional. They help compare how different listeners hear music AI; for that they are only ever
				used in aggregate.
			</p>
		</div>
		<div class="progress" aria-label="Question {step + 1} of {questions.length}">
			{#each questions as x, i (x.id)}
				<span class:done={answers[x.id] !== undefined} class:here={i === step}></span>
			{/each}
		</div>
		<div class="body">
			{#key q.id}
				<JudgeQuestionField question={q} bind:value={answers[q.id]} />
			{/key}
			<p class="reward mono">+25 XP for answering · {answered}/{questions.length} answered</p>
		</div>
		<label class="public">
			<input type="checkbox" bind:checked={isPublic} />
			<span>
				<strong>Show my answers on my profile</strong>
				<span class="muted">{isPublic ? 'Anyone can see them on your public profile.' : 'Off: only you see them.'} You can change this in Settings.</span>
			</span>
		</label>
		{#if error}<p class="error">{error}</p>{/if}
		<div class="actions">
			<button class="btn btn-ghost" onclick={later} disabled={busy}>Later</button>
			<span class="grow"></span>
			{#if step > 0}<button class="btn" onclick={() => (step -= 1)} disabled={busy}>Back</button>{/if}
			<button class="btn btn-primary" onclick={next} disabled={busy}>
				{step < questions.length - 1 ? (answers[q.id] === undefined ? 'Skip' : 'Next') : 'Finish'}
			</button>
		</div>
	{:else}
		<p class="muted">Loading…</p>
	{/if}
</div>

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 50;
		background: color-mix(in srgb, var(--bg) 60%, transparent);
		backdrop-filter: blur(3px);
	}
	.dialog {
		position: fixed;
		z-index: 51;
		left: 50%;
		top: 50%;
		translate: -50% -50%;
		max-height: calc(100vh - 32px);
		overflow: auto;
		outline: none;
		width: min(560px, calc(100vw - 32px));
		padding: 30px;
		border: 1px solid var(--line);
		border-radius: 20px;
		background: var(--surface);
		color: var(--ink);
		box-shadow: var(--shadow);
	}
	h2 {
		margin: 0 0 8px;
		font-size: 1.8rem;
	}
	.head p {
		margin: 0;
	}
	.muted {
		color: var(--muted);
		font-size: 0.92rem;
	}
	.progress {
		display: flex;
		gap: 6px;
		margin: 20px 0 22px;
	}
	.progress span {
		flex: 1;
		height: 4px;
		border-radius: 2px;
		background: color-mix(in srgb, var(--ink) 12%, transparent);
		transition: background 0.3s;
	}
	.progress span.done {
		background: var(--signal);
	}
	.progress span.here {
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--signal) 60%, transparent);
	}
	.body {
		min-height: 150px;
	}
	.reward {
		margin: 16px 0 0;
		font-size: 0.78rem;
		color: var(--muted);
	}
	.public {
		display: flex;
		gap: 10px;
		align-items: flex-start;
		margin-top: 18px;
		padding: 12px 14px;
		border: 1px solid var(--line);
		border-radius: 12px;
		cursor: pointer;
		font-size: 0.92rem;
	}
	.public input {
		margin-top: 3px;
		accent-color: var(--signal);
	}
	.public .muted {
		display: block;
		font-size: 0.85rem;
	}
	.actions {
		display: flex;
		gap: 8px;
		align-items: center;
		margin-top: 24px;
	}
	.grow {
		flex: 1;
	}
</style>
