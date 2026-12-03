import { redirect } from '@sveltejs/kit';

/** The leaderboards live on the homepage (all benchmarks) and on each benchmark's page. */
export function load() {
	redirect(308, '/#leaderboards');
}
