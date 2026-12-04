/// <reference types="unplugin-icons/types/svelte" />
declare global {
	/** The site version (the specification's), set at build time from spec/src/lib/nav.ts. */
	const __MIB_VERSION__: string;
	const __MIB_VERSION_DATE__: string;
	namespace App {
		interface Error {
			message: string;
			code?: string;
		}
	}
}
export {};
