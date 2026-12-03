import { error, redirect } from '@sveltejs/kit';
import { api, ApiError, systemHref, type System } from '#lib/api.ts';

// Systems no longer have pages of their own: each is a variant on its model's page.
export async function load({ fetch, params }) {
	const id = `${params.provider}/${params.name}`;
	let system: System;
	try {
		({ system } = await api<{ system: System }>(`/systems/${id}`, {}, fetch));
	} catch (e) {
		if (e instanceof ApiError && e.status === 404) error(404, 'No such system');
		throw e;
	}
	if (!system.model) error(404, 'This system has no model page');
	redirect(308, systemHref(system, id));
}
