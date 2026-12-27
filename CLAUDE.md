# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands run from the repository root. Requires Node.js 18+ (npm, pnpm or yarn). The lockfile is `package-lock.json`, so dependencies are installed with npm.

| Command | Purpose |
|---------|---------|
| `npm install` | Install dependencies |
| `npm run dev` (alias `npm start`) | Start dev server at http://localhost:4321 |
| `npm run build` | Build the production site into `./dist/` |
| `npm run preview` | Serve the production build locally |
| `npx astro check` | Type-check config and validate Starlight content collections |
| `npx astro --help` | Astro CLI help |

There is no test suite, linter, or formatter configured. The verification steps before pushing are `npx astro check` followed by `npm run build`; there are no individual tests to run.

## Architecture

- **Static docs site** built with Astro and the Starlight docs integration (`@astrojs/starlight`).
- **Pages**: `src/content/docs/**/*.md` and `*.mdx`. Each file becomes a route at its path (e.g. `guides/install-loaders.md` → `/guides/install-loaders/`). Every page needs `title` and `description` frontmatter enforced by Starlight's schema.
- **Content config**: `src/content.config.ts` registers the `docs` collection with Starlight's `docsLoader()` and `docsSchema()`.
- **Site config**: `astro.config.mjs` sets the title, description, GitHub social link, and the sidebar (Guides + Reference sections).
- **Types**: `tsconfig.json` extends `astro/tsconfigs/strict` and includes `.astro/types.d.ts`.
- **Assets**: `public/` (favicon) and `src/assets/`.
- **Output**: `./dist/`; `node_modules/`, `.astro/`, `.out/`, `.cache/` are gitignored.
- This repository contains only the documentation site. The LiteMC library itself (`kotykua/litemc`, Java) lives separately; library issues and PRs belong there.
- Per the README, changes merged to `master` are published automatically.

## Conventions

- Page sources: `src/content/docs/<section>/<slug>.md` (home page is `src/content/docs/index.mdx`).
- Starlight components such as `<CardGrid>` and `<Card>` are available in `.mdx` files; inter-page links use absolute path style (`/guides/install-mods/`).
- Documentation prose is written in Ukrainian (see README.md); frontmatter keys are English.
- The site is published at github.com/kotykua/litemc-docs; links to the library repo appear in `astro.config.mjs` and README.md.
