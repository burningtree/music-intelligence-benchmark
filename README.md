# Music Intelligence Benchmark — specification site

The research specification for MIB, built with [Astro](https://astro.build) as a static site.

## Run it

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

The built site is written to `dist/`. Pushing to `main` deploys it to GitHub Pages via `.github/workflows/deploy.yml`.

## Editing the specification

Every chapter is a Markdown file in `src/content/docs/`. Frontmatter controls where it appears:

```yaml
---
title: Source separation
description: One-sentence summary shown under the title and on the home page.
part: families        # overview | method | families | human | delivery | appendix
order: 23             # position in the navigation
code: F4              # optional family code (F1–F9), drives colour coding
phase: Phase 3        # optional roadmap phase chip
---
```

Callouts use GitHub-style alert syntax, so the files also read well on GitHub:

```md
> [!PRINCIPLE] Optional title
> Body text.
```

Kinds: `NOTE`, `PRINCIPLE`, `EXAMPLE`, `WARNING`, `MVP` (shown as “First release”).

## Structure

| Path | Contents |
| --- | --- |
| `src/content/docs/` | Specification chapters (Markdown) |
| `src/pages/index.astro` | Home page |
| `src/pages/spec/[...slug].astro` | Chapter layout: sidebar, contents, previous/next |
| `src/layouts/Base.astro` | Header, footer, theme toggle |
| `src/styles/global.css` | Design tokens and all styles |
| `src/lib/` | Navigation helpers and Markdown plugins |
