// OAuth discovery for MCP clients (RFC 9728, RFC 8414), answered by the Go API.
// Only these documents; everything else under /.well-known stays a 404.
import { error } from '@sveltejs/kit';
import { API_URL } from '$app/env/private';

const DOCS = new Set([
	'oauth-protected-resource',
	'oauth-protected-resource/api/mcp',
	'oauth-authorization-server',
	'oauth-authorization-server/api/mcp',
	'openid-configuration'
]);

export async function GET({ params, fetch }) {
	if (!DOCS.has(params.path)) error(404, 'Not found');
	// openid-configuration and the path-suffixed form are aliases some clients try.
	const doc = params.path.startsWith('oauth-protected-resource') ? params.path : 'oauth-authorization-server';
	const res = await fetch(new URL(`/api/well-known/${doc}`, API_URL));
	return new Response(res.body, {
		status: res.status,
		headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300', 'Access-Control-Allow-Origin': '*' }
	});
}
