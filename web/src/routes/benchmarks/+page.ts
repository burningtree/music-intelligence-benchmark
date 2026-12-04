import { redirect } from '@sveltejs/kit';

/** The suite of benchmarks is on the homepage. */
export function load() {
	redirect(308, '/#benchmarks');
}
