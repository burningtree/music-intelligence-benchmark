// Crawlers may read every public page; private and personal pages stay out.
// AI crawlers are welcome: the benchmark's results and method are meant to be cited.
export function GET({ url }) {
	const body = [
		'User-agent: *',
		'Allow: /',
		'Disallow: /admin',
		'Disallow: /settings',
		'Disallow: /oauth/',
		'Disallow: /battles',
		'Disallow: /battle/',
		'Disallow: /xp',
		'Disallow: /signin',
		'Disallow: /api/',
		'Allow: /api/media/',
		'',
		`Sitemap: ${url.origin}/sitemap.xml`,
		''
	].join('\n');
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
