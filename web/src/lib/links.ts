// Profile links: which site a web address is on, for its label.
const sites: [RegExp, string][] = [
	[/(^|\.)(x|twitter)\.com$/, 'X'],
	[/(^|\.)spotify\.com$/, 'Spotify'],
	[/(^|\.)rateyourmusic\.com$/, 'RateYourMusic'],
	[/(^|\.)soundcloud\.com$/, 'SoundCloud'],
	[/(^|\.)bandcamp\.com$/, 'Bandcamp'],
	[/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
	[/(^|\.)instagram\.com$/, 'Instagram'],
	[/(^|\.)last\.fm$/, 'Last.fm'],
	[/(^|\.)discogs\.com$/, 'Discogs'],
	[/(^|\.)music\.apple\.com$/, 'Apple Music'],
	[/(^|\.)tiktok\.com$/, 'TikTok'],
	[/(^|\.)bsky\.app$/, 'Bluesky'],
	[/(^|\.)github\.com$/, 'GitHub'],
	[/(^|\.)linkedin\.com$/, 'LinkedIn'],
	[/(^|\.)suno\.com$/, 'Suno'],
	[/(^|\.)threads\.(net|com)$/, 'Threads']
];

/** The site's name ("Spotify") and the rest of the address, shortened ("user/abc"). */
export function describeLink(href: string): { site: string; rest: string } {
	try {
		const u = new URL(href);
		const host = u.hostname.replace(/^www\./, '');
		const site = sites.find(([re]) => re.test(host))?.[1];
		const path = decodeURIComponent(u.pathname).replace(/^\/|\/$/g, '');
		if (site) return { site, rest: path.length > 32 ? path.slice(0, 31) + '…' : path };
		return { site: host, rest: '' };
	} catch {
		return { site: href, rest: '' };
	}
}
