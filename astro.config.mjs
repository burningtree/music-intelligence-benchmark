// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import { remarkCallouts, rehypeTableWrap, rehypeBaseLinks } from './src/lib/remark-callouts.mjs';

// Served from GitHub Pages at https://burningtree.github.io/music-intelligence-benchmark/
const base = '/music-intelligence-benchmark';

export default defineConfig({
  site: 'https://burningtree.github.io',
  base,
  integrations: [mdx()],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkCallouts],
      rehypePlugins: [rehypeTableWrap, [rehypeBaseLinks, { base }]],
    }),
  },
});
