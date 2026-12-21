# period-calendar

Before changing code: load skill `sito-web` (releases: `sito-release`). This file only holds what is specific to this repo; it wins over the skill.

App web (es/en) para registrar periodos, diario y predicciones de ciclo. Datos en IndexedDB, preferencias en `localStorage`, Supabase opcional.

## Stack

- React 19, TypeScript ~5.9, Vite 8, Tailwind 4, React Router 7, TanStack Query 5, i18next, react-hook-form.
- `@sito/ui` 0.11, `@sito/dashboard` 0.4, `@sito/dashboard-app` 0.4, `@sito/feature-usage` 0.1.0-alpha.4 (npm).
- ESLint 9 + Prettier, Vitest 4, husky, pnpm 10 (lint is eslint, not oxlint).

## Commands

- Dev: `pnpm dev`; build: `pnpm build 2>&1 | tail -40`; lint: `pnpm lint 2>&1 | tail -40` (`lint:fix`); format: `pnpm format`
- Test: `pnpm test --reporter=dot`; deploy: `pnpm deploy` (Firebase hosting:sito-period)

## Structure

- `src/{views,layouts,components,hooks,providers,lib,lang,styles}`; `src/Routes.tsx`, `src/config.ts`, `src/i18.ts`.

## Hard rules

- Search existing components/hooks/utils and @sito/* libs before writing a new helper.
- Local `AGENTS.md` and `../ARCHITECTURE_RULES.md` are mandatory architecture references (Context+Provider, one component/hook per file, central routes, i18n).
- Dashboard-app stack rules: see skill reference and `../shared-docs/SUMMARY.md`.

## On-demand docs

- `../ARCHITECTURE_RULES.md`: read before adding a module/feature, moving files or changing providers/routing.
- `AGENTS.md`: read before structural changes.
- `SUPABASE_SETUP.md`: read before touching remote persistence/auth.
- `README.md`: domain features (periods, diary, predictions, themes girl/boy).

## Don't read

- `node_modules`, `dist`, `.firebase`, `.gstack`, `pnpm-lock.yaml`, `.env*`, `public/` assets.

## Feature usage

- Count actions, never page views. Every new user-facing action gets a slug in `src/lib/featureUsage/constants.ts` and a one-line `track("...")` (`useTrackFeature`) where it succeeds; a test checks catalogue vs calls. Nothing is sent before the user accepts (consent).
