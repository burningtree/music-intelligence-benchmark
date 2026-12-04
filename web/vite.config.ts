import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { FileSystemIconLoader } from 'unplugin-icons/loaders';
import Icons from 'unplugin-icons/vite';
// @ts-expect-error -- Node's type definitions aren't installed; this file runs in Node.
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// The site's version is the specification's: one number, kept in spec/src/lib/nav.ts.
function specVersion() {
	try {
		const nav = readFileSync(new URL('../spec/src/lib/nav.ts', import.meta.url), 'utf8');
		return {
			version: nav.match(/VERSION = '([^']+)'/)?.[1] ?? 'dev',
			date: nav.match(/VERSION_DATE = '([^']+)'/)?.[1] ?? ''
		};
	} catch {
		return { version: 'dev', date: '' };
	}
}
const spec = specVersion();

export default defineConfig({
	define: { __MIB_VERSION__: JSON.stringify(spec.version), __MIB_VERSION_DATE__: JSON.stringify(spec.date) },
	// Icons are compiled into components at build time: `import X from '~icons/iconoir/<name>'`.
	// `~icons/mib/<name>` are our own, drawn in Iconoir's style, in src/lib/icons/.
	plugins: [
		sveltekit({ adapter: adapter() }),
		Icons({ compiler: 'svelte', scale: 1, customCollections: { mib: FileSystemIconLoader('./src/lib/icons') } })
	]
});
