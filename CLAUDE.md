# flea-market-front

Frontend (SPA) of the flea-market project. The backend lives in the sibling repository `../flea-market-back` (Laravel API, PHP 8.5).

## Specification

TODO: the path to the code spec has not been provided yet. Once it is, link it here and read it before implementing features.

## Language

The repository is public and **English-only**: code, comments, UI strings, docs, tests and commit messages. Git hooks in `.githooks/` (`pre-commit`, `commit-msg`) reject any Cyrillic text. Do not bypass them with `--no-verify`.

## Stack

Vue 3.5 · Vite 8 · TypeScript 6 · Vue Router 5 · Pinia 4 · Vitest 5 (jsdom, @vue/test-utils) · ESLint 10 + Oxlint · Prettier. Package manager: **npm** (Node 26).

Library versions are recent — check APIs against `package.json` and the docs (context7) rather than from memory.

## Commands

```sh
npm run dev                 # Vite dev server
npm run build               # type-check + production build
npm run type-check          # vue-tsc --build
npm run lint                # oxlint + eslint, both with --fix (they modify files)
npm run format              # prettier --write src/
npm run test:unit -- --run  # run unit tests once (without --run it watches)
npm run test:unit -- --run src/__tests__/App.spec.ts   # single file
```

Before calling a task done: `type-check`, `lint`, `test:unit -- --run`.

## Conventions

- Components are SFCs with `<script setup lang="ts">` and the Composition API; do not use the Options API.
- Pinia stores use the setup style (`defineStore('name', () => { ... })`) and live in `src/stores/`.
- Import from `src/` through the `@/` alias.
- Pages go in `src/views/` (lazy-loaded in the router), reusable components in `src/components/`, composables in `src/composables/`, API access in `src/api/`.
- Tests live next to the code in `__tests__/*.spec.ts`.
- The backend API address comes from `import.meta.env.VITE_API_BASE_URL` (template in `.env.example`, local values in `.env.local`, which is not committed).
- Do not add new dependencies or UI libraries without approval.

## Claude Code skills and plugins

- Project skills in `.claude/skills/` (versions pinned in `skills-lock.json`): `vue`, `vite`, `pinia`, `vitest` (antfu/skills), `vue-best-practices`, `vue-router-best-practices`, `vue-testing-best-practices` (vuejs-ai/skills). Update with `npx skills update -p`.
- Plugins (`.claude/settings.json`): `typescript-lsp`, `context7` (up-to-date library docs), `playwright` (checking the UI in a browser), `frontend-design` (layout and visual design).
