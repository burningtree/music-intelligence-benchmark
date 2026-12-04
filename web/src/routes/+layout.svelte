<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import { PUBLIC_SPEC_URL } from '$app/env/public';
	import Logo from '#lib/components/Logo.svelte';
	import Avatar from '#lib/components/Avatar.svelte';
	import BattleIcon from '~icons/mib/swords';

	let { data, children } = $props();
	let menuOpen = $state(false);

	function toggleTheme() {
		const root = document.documentElement;
		const dark = root.dataset.theme
			? root.dataset.theme === 'dark'
			: matchMedia('(prefers-color-scheme: dark)').matches;
		root.dataset.theme = dark ? 'light' : 'dark';
		localStorage.setItem('mib-theme', root.dataset.theme);
	}

	const current = (path: string) => page.url.pathname === path || page.url.pathname.startsWith(path + '/');
</script>

<svelte:head>
	<title>Music Intelligence Benchmark</title>
	<meta name="description" content="An independent, community-powered benchmark of music AI: blind listening battles and public leaderboards." />
</svelte:head>

<header class="site-header">
	<div class="wrap bar">
		<a class="brand" href="/">
			<Logo />
			<span>Music Intelligence <em>Benchmark</em></span>
		</a>
		<nav aria-label="Primary">
			<a class="battle" class:on={current('/battle')} href="/battle" aria-current={current('/battle') ? 'page' : undefined}>
				<BattleIcon aria-hidden="true" />Battle
			</a>
			<a href="/leaderboards" class:on={current('/leaderboards')}>Leaderboards</a>
			{#if data.me?.admin}<a href="/admin" class:on={current('/admin')}>Admin</a>{/if}
		</nav>
		<div class="right">
			<a class="ext" href={PUBLIC_SPEC_URL + '/introduction'} rel="external">
				<span class="long">Specification</span><span class="short">Spec</span><span class="arrow" aria-hidden="true">↗</span>
			</a>
			<button class="icon-btn" onclick={toggleTheme} aria-label="Toggle dark mode">◐</button>
			{#if data.me}
				<div class="menu">
					<button class="me" onclick={() => (menuOpen = !menuOpen)} aria-expanded={menuOpen} aria-haspopup="menu">
						<Avatar username={data.me.username} url={data.me.avatarUrl} size={30} />
						<span class="who">{data.me.username}</span>
					</button>
					{#if menuOpen}
						<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions, a11y_interactive_supports_focus -->
						<div class="dropdown" role="menu" onclick={() => (menuOpen = false)}>
							<a role="menuitem" href="/u/{data.me.username}">Profile</a>
							<a role="menuitem" href="/settings">Settings</a>						</div>
					{/if}
				</div>
			{:else}
				<a class="btn btn-sm btn-ghost" href="/signin?next={encodeURIComponent(page.url.pathname)}">Sign in</a>
				<a class="btn btn-sm btn-primary" href="/signup?next={encodeURIComponent(page.url.pathname)}">Join</a>
			{/if}
		</div>
	</div>
</header>

<main>
	{@render children()}
</main>

<footer class="site-footer">
	<div class="wrap foot">
		<div class="fb">
			<Logo />
			<span>Music Intelligence Benchmark · an open, independent benchmark of music AI</span>
		</div>
		<div class="links">
			<a href={PUBLIC_SPEC_URL + '/introduction'}>Specification</a>
			<a href="/vendors">Vendors</a>
			<a href={PUBLIC_SPEC_URL + '/governance'}>Openness</a>
			<a href="https://github.com/burningtree/music-intelligence-benchmark">Source</a>
		</div>
	</div>
</footer>

<style>
	.site-header {
		position: sticky;
		top: 0;
		z-index: 20;
		background: color-mix(in srgb, var(--bg) 88%, transparent);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid var(--line);
	}
	.bar {
		display: flex;
		align-items: center;
		gap: 28px;
		height: 62px;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		text-decoration: none;
		font-weight: 600;
		white-space: nowrap;
	}
	.brand em {
		font-family: var(--font-serif);
		font-weight: 400;
		font-size: 1.1em;
	}
	nav {
		display: flex;
		gap: 4px;
		flex: 1;
	}
	nav a {
		text-decoration: none;
		padding: 7px 12px;
		border-radius: 999px;
		color: var(--ink-2);
		font-size: 0.93rem;
	}
	nav a:hover {
		background: var(--surface-2);
	}
	nav a.on {
		color: var(--ink);
		background: var(--surface-2);
	}
	.right {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	/* Leaves the app for the specification site, so it sits apart with an outward arrow. */
	.ext {
		display: inline-flex;
		align-items: baseline;
		gap: 4px;
		text-decoration: none;
		padding: 7px 12px;
		border-radius: 999px;
		color: var(--ink-2);
		font-size: 0.93rem;
		white-space: nowrap;
	}
	.ext:hover {
		background: var(--surface-2);
		color: var(--ink);
	}
	.ext .arrow {
		font-size: 0.85em;
		color: var(--muted);
		transition: transform 0.15s;
	}
	.ext:hover .arrow {
		color: var(--ink);
		transform: translate(1px, -1px);
	}
	.ext .short {
		display: none;
	}
	/* Battle is the one thing to do here, so it leads the menu in the signal colour. */
	nav a.battle {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		margin-right: 6px;
		padding: 6px 14px 6px 11px;
		font-weight: 600;
		color: var(--signal-ink);
		background: color-mix(in srgb, var(--signal) 12%, transparent);
		border: 1px solid color-mix(in srgb, var(--signal) 40%, transparent);
		transition: background 0.15s, border-color 0.15s, color 0.15s;
	}
	nav a.battle :global(svg) {
		width: 1.15em;
		height: 1.15em;
		flex-shrink: 0;
	}
	nav a.battle:hover {
		background: color-mix(in srgb, var(--signal) 20%, transparent);
		border-color: var(--signal);
	}
	nav a.battle.on {
		color: #fff;
		background: var(--signal);
		border-color: var(--signal);
	}
	.icon-btn {
		width: 36px;
		height: 36px;
		border-radius: 50%;
		border: 1px solid transparent;
		background: transparent;
		color: var(--ink);
		cursor: pointer;
		font-size: 1rem;
	}
	.icon-btn:hover {
		background: var(--surface-2);
	}
	.menu {
		position: relative;
	}
	.me {
		display: flex;
		align-items: center;
		gap: 8px;
		background: transparent;
		border: 1px solid var(--line);
		border-radius: 999px;
		padding: 3px 12px 3px 3px;
		color: var(--ink);
		font: inherit;
		font-size: 0.9rem;
		cursor: pointer;
	}
	.me:hover {
		border-color: var(--line-strong);
	}
	.dropdown {
		position: absolute;
		right: 0;
		top: calc(100% + 6px);
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: 12px;
		box-shadow: var(--shadow);
		padding: 6px;
		min-width: 160px;
		display: grid;
	}
	.dropdown a {
		padding: 8px 10px;
		border-radius: 8px;
		text-decoration: none;
	}
	.dropdown a:hover {
		background: var(--surface-2);
	}
	main {
		min-height: calc(100vh - 62px - 120px);
		padding-bottom: 96px;
	}
	.site-footer {
		border-top: 1px solid var(--line);
		padding: 28px 0 40px;
		color: var(--muted);
		font-size: 0.88rem;
	}
	.foot {
		display: flex;
		justify-content: space-between;
		gap: 20px;
		flex-wrap: wrap;
	}
	.fb {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.links {
		display: flex;
		gap: 18px;
	}
	@media (max-width: 760px) {
		.brand span,
		.who {
			display: none;
		}
		.bar {
			gap: 10px;
		}
		/* The links scroll sideways; Battle, the theme switch and the account stay in view. */
		nav {
			min-width: 0;
			overflow-x: auto;
			scrollbar-width: none;
			mask-image: linear-gradient(to right, #000 calc(100% - 24px), transparent);
		}
		nav::-webkit-scrollbar {
			display: none;
		}
		nav a {
			white-space: nowrap;
			padding: 7px 9px;
		}
		.right {
			flex-shrink: 0;
			gap: 2px;
		}
		.ext {
			padding: 7px 8px;
		}
		.ext .long {
			display: none;
		}
		.ext .short {
			display: inline;
		}
		nav a.battle {
			margin-right: 2px;
			padding: 6px 11px 6px 9px;
		}
	}
	@media (max-width: 420px) {
		/* Join stays; signing in is one tap away from it. */
		.right :global(.btn-ghost) {
			display: none;
		}
	}
</style>
