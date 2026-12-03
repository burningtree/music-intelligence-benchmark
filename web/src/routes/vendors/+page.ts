import { api, type Vendor } from '#lib/api.ts';

export async function load({ fetch }) {
	return { vendors: await api<Vendor[]>('/vendors', {}, fetch) };
}
