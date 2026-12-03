import { redirect } from '@sveltejs/kit';

/** Brief pages moved into Admin. */
export function load({ params }) {
	redirect(308, `/admin/briefs/${params.id}`);
}
