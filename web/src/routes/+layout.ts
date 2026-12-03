import { api, ApiError, type Family, type Me } from '#lib/api.ts';

export async function load({ fetch, depends }) {
	depends('app:me');
	const [families, me] = await Promise.all([
		api<Family[]>('/families', {}, fetch),
		api<Me>('/me', {}, fetch).catch((e) => {
			if (e instanceof ApiError && e.status === 401) return null;
			throw e;
		})
	]);
	return { families, me };
}
