import { api, type AdminUser } from '#lib/api.ts';

export async function load({ fetch }) {
	return { users: await api<AdminUser[]>('/admin/users', {}, fetch) };
}
