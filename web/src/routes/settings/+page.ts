import { redirect } from '@sveltejs/kit';
import { api, type Passkey } from '#lib/api.ts';

export async function load({ fetch, parent, depends }) {
	depends('app:passkeys');
	const { me } = await parent();
	if (!me) redirect(303, '/signin?next=/settings');
	return { passkeys: await api<Passkey[]>('/me/passkeys', {}, fetch) };
}
