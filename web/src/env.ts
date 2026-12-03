import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	API_URL: {
		description: 'Base URL of the Go API. Browser requests to /api/* are proxied there.',
		schema: (v) => v || 'http://127.0.0.1:8787'
	},
	PUBLIC_SPEC_URL: {
		public: true,
		description: 'Base URL of the specification site (without trailing slash).',
		schema: (v) => v || 'https://burningtree.github.io/music-intelligence-benchmark/spec'
	}
});
