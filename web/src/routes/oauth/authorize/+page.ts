import { redirect } from '@sveltejs/kit';
import { api, ApiError, type OAuthAccount } from '#lib/api.ts';

// The consent page an MCP client (ChatGPT, …) sends the browser to. Signed-out
// visitors sign in first and come back here with the same request.
export async function load({ fetch, parent, url }) {
	const { me } = await parent();
	if (!me) redirect(303, `/signin?next=${encodeURIComponent(url.pathname + url.search)}`);
	if (me.kind === 'guest') return { guest: true as const };
	try {
		const info = await api<{ client: { name: string; redirectHost: string }; accounts: OAuthAccount[] }>(
			`/oauth/authorize${url.search}`,
			{},
			fetch
		);
		return { guest: false as const, ...info, problem: null };
	} catch (e) {
		if (e instanceof ApiError && e.status === 400) return { guest: false as const, client: null, accounts: [], problem: e.message };
		throw e;
	}
}
