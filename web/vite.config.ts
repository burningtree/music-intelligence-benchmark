import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { FileSystemIconLoader } from 'unplugin-icons/loaders';
import Icons from 'unplugin-icons/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	// Icons are compiled into components at build time: `import X from '~icons/iconoir/<name>'`.
	// `~icons/mib/<name>` are our own, drawn in Iconoir's style, in src/lib/icons/.
	plugins: [
		sveltekit({ adapter: adapter() }),
		Icons({ compiler: 'svelte', scale: 1, customCollections: { mib: FileSystemIconLoader('./src/lib/icons') } })
	]
});
