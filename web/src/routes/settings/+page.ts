import { redirect } from '@sveltejs/kit';
import { api, type Connection, type Passkey } from '#lib/api.ts';

export async function load({ fetch, parent, depends }) {
	depends('app:passkeys');
	depends('app:connections');
	const { me } = await parent();
	if (!me) redirect(303, '/signin?next=/settings');
	const [passkeys, connections] = await Promise.all([
		api<Passkey[]>('/me/passkeys', {}, fetch),
		api<Connection[]>('/me/connections', {}, fetch)
	]);
	return { passkeys, connections };
}
