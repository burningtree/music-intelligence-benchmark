import { redirect } from '@sveltejs/kit';
import { api, type Connection, type JudgeProfile, type Passkey } from '#lib/api.ts';

export async function load({ fetch, parent, depends }) {
	depends('app:passkeys');
	depends('app:connections');
	depends('app:profile');
	const { me } = await parent();
	if (!me) redirect(303, '/signin?next=/settings');
	const [passkeys, connections, profile] = await Promise.all([
		api<Passkey[]>('/me/passkeys', {}, fetch),
		api<Connection[]>('/me/connections', {}, fetch),
		me.kind === 'person' ? api<JudgeProfile>('/me/profile', {}, fetch) : null
	]);
	return { passkeys, connections, profile };
}
