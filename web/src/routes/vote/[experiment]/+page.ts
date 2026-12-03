import { redirect } from '@sveltejs/kit';

// Battles moved to /battle, where the task is picked at random.
export function load() {
	redirect(308, '/battle');
}
