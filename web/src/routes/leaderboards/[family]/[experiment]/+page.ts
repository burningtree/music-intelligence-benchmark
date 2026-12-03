import { redirect } from '@sveltejs/kit';

/** Each task's leaderboard is a section of its benchmark's page. */
export function load({ params }) {
	redirect(308, `/benchmarks/${params.family}#${params.experiment}`);
}
