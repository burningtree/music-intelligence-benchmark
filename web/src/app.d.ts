/// <reference types="unplugin-icons/types/svelte" />
declare global {
	namespace App {
		interface Error {
			message: string;
			code?: string;
		}
	}
}
export {};
