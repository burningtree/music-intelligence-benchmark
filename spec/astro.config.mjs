// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import { remarkCallouts, rehypeTableWrap, rehypeBaseLinks } from './src/lib/remark-callouts.mjs';

// Served from GitHub Pages at https://spec.musicintelligence.xyz/ (custom domain, so no base path).
// Old https://burningtree.github.io/music-intelligence-benchmark/… links (from before the repository moved to the
// music-intelligence organisation) are redirected there by GitHub.
const base = '';

export default defineConfig({
  site: 'https://spec.musicintelligence.xyz',
  base,
  integrations: [mdx()],
  // Methodology pages merged in v0.11: keep the old addresses working.
  redirects: {
    '/spec/evaluation-framework': `${base}/spec/evaluation`,
    '/spec/experiment-protocol': `${base}/spec/evaluation#experiment-protocol`,
    '/spec/statistics': `${base}/spec/evaluation#statistics`,
    '/spec/efficiency-accessibility': `${base}/spec/systems-and-access#efficiency--accessibility`,
    '/spec/evaluators': `${base}/spec/integrity#ai-judges`,
  },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkCallouts],
      rehypePlugins: [rehypeTableWrap, [rehypeBaseLinks, { base }]],
    }),
  },
});
