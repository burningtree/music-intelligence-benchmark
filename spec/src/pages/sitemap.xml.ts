// Every specification page, for search engines.
import type { APIRoute } from 'astro';
import { getDocs, href } from '../lib/nav';

export const GET: APIRoute = async ({ site }) => {
  const docs = await getDocs();
  const loc = (path: string) => new URL(path, site).href;
  // Pages are served with a trailing slash (GitHub Pages redirects the bare path).
  const urls = [loc('/'), ...docs.map((d) => loc(href(d) + '/'))];
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `<url><loc>${u}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
