import { redirect } from '@sveltejs/kit';

/** The leaderboards are on the benchmarks page now, one ranking per benchmark. */
export function load() {
	redirect(308, '/benchmarks');
}
