import { api, type Rules } from '#lib/api.ts';

export async function load({ fetch }) {
	return { rules: await api<Rules>('/rules', {}, fetch) };
}
