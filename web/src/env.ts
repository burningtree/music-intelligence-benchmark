import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	API_URL: {
		description: 'Base URL of the Go API. Browser requests to /api/* are proxied there.',
		schema: (v) => v || 'http://127.0.0.1:8787'
	},
	API_ORIGIN: {
		description:
			'Set by `mib web` (the production API): requests from this app are sent on with this Origin, the one that API accepts.',
		schema: (v) => v || ''
	},
	PUBLIC_SPEC_URL: {
		public: true,
		description: 'Base URL of the specification site (without trailing slash).',
		schema: (v) => v || 'https://spec.musicintelligence.xyz/spec'
	}
});
