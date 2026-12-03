import { redirect } from '@sveltejs/kit';

/** A benchmark's leaderboard is on its own page now. */
export function load({ params }) {
	redirect(308, `/benchmarks/${params.family}#leaderboard`);
}
