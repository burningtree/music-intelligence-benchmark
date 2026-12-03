import { redirect } from '@sveltejs/kit';

/** The brief explorer moved into Admin. */
export function load({ url }) {
	redirect(308, `/admin/briefs${url.search}`);
}
