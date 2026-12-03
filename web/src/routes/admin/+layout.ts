import { error, redirect } from '@sveltejs/kit';

/** Every admin page is for editors only. */
export async function load({ parent, url }) {
	const { me } = await parent();
	if (!me) redirect(303, `/signin?next=${encodeURIComponent(url.pathname + url.search)}`);
	if (!me.admin) error(403, 'Only editors can open the admin pages.');
	return {};
}
