# Code health plan — Period Calendar

Date: 2026-12-21

Status: **done** (0.1.1)

Summary: The app has no CI, only 2 test files for 225 source files, a README that says `npm` (the repo is pnpm) and Vite 7 (it is Vite 8). The code has no TODOs and few silent catches; duplication is mostly three legal pages and repeated form blocks (jscpd: 13 clones, 2.56%). One file has uncommitted foreign changes: not touched. Related plan: `plans/PLAN-tailwind-conventions.md`.

## Top gaps

1. No `.github/` at all: lint/test/build never run on a fresh machine; `package.json` has `deploy` but nothing gates it. Tests: 2 files (`src` has 225).
2. Three copies of the same page body: `views/Info/PrivacyPolicy/PrivacyPolicy.tsx:13-32`, `TermsAndConditions.tsx:15-43`, `CookiesPolicy.tsx:20-48` (jscpd, 19-28 lines each) → one `InfoPage` component fed by sections.
3. Same-form blocks repeated: `SignIn.tsx:25-40` ≈ `SignUp.tsx:26-41`; `DailyLog.tsx:323-344,500-521` ≈ `PeriodLog.tsx:153-186`; `Routes.tsx:56-147` has two 60-80-line route lists that are near copies.
4. Own `classNames` (`src/lib/classNames.ts:3`) duplicates `@sito/ui`'s `classNames`; it is imported by only 1 file; `SW update` hook + dialog are copied (see habbit-tracker plan).
5. Stale docs: README says `npm install`/`npm run …` and Vite 7 (`README.md:20,36-47`) but `packageManager` is `pnpm@10.33.1` and `vite` is `8.1.7`; no `.nvmrc`, no `engines`.
6. `eslint .` without `--max-warnings 0` (`package.json:11`); no `format:check` script; no TODO rule.

## Checklist

| #   | Check                     | Status  | Evidence                                                                                                                                                                                                                                                                                                                                       | Fix                                                                                      |
| --- | ------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 1   | TODO/FIXME without ticket | OK      | 0 in `src`                                                                                                                                                                                                                                                                                                                                     | Add rule to keep 0                                                                       |
| 2   | Wrong abstraction         | OK      | no flag params/positional booleans found; `CalendarDayData` (8 booleans) is a state shape; `PredictionCard` `variant` prop only (`types.ts:11`)                                                                                                                                                                                                | none                                                                                     |
| 3   | Duplicated helpers        | Partial | gaps 2-4; `formatDate` own in `lib/dates.ts:42` (3 importers, not compared with lib)                                                                                                                                                                                                                                                           | `InfoPage`; use `@sito/ui` `classNames`                                                  |
| 4   | Silent fake success       | Partial | `storage.ts:158` logs and returns `null` (session lookup); `storage.ts:419`, `PredictionCard/utils.ts:22,35` fall back to defaults on bad localStorage (fine); `DailyLog.tsx:244` shows an error notification (good); `SignOut.tsx:18` and auth provider log only; `?? []` in `Calendar.tsx:96`, `DailyLogsSupabaseClient.ts:33`; no mock data | Keep; make `storage.ts:158` failure visible if sync depends on it (not verified)         |
| 5   | Lint guard                | Partial | `eslint.config.js` recommended (has `no-empty`); no `--max-warnings 0`, no TODO rule, no jscpd                                                                                                                                                                                                                                                 | Add flag + rule                                                                          |
| 6   | One-command setup         | Partial | `.env.example` covers all 11 `VITE_*` read; README commands exist except it uses npm; `packageManager` set; no `.nvmrc`/`engines`                                                                                                                                                                                                              | Fix README to pnpm; add `.nvmrc`, `engines`                                              |
| 7   | CI                        | Missing | no `.github/workflows`                                                                                                                                                                                                                                                                                                                         | Add `ci.yml` from notes (frozen install, format:check, lint, test, build; actions v7/v6) |
| 8   | Agent docs                | Partial | `CLAUDE.md` 36 lines (Stack/Commands/Structure), `AGENTS.md` 7; no "search before writing a helper"                                                                                                                                                                                                                                            | Add the line                                                                             |

## Steps

1. **S** — CI: add `.github/workflows/ci.yml`; add `format:check`, `--max-warnings 0`, `.nvmrc`, `engines`. Files: workflow, `package.json`.
2. **S** — Fix README (pnpm commands, Vite 8) and add the agent-doc line.
3. **M** — `InfoPage` component for the 3 legal pages (move first, no visual change). Files: `src/views/Info/*`.
4. **S** — Replace `src/lib/classNames.ts` with `@sito/ui` `classNames` (check the pinned 0.11.0 exports it; else bump `@sito/ui`).
5. **M** — Extract shared auth form block (`SignIn`/`SignUp`) only if a third use appears; otherwise leave. Split `Routes.tsx` route lists.
6. **M** — Tests for `storage.ts`, `dates.ts` and prediction utils (the data layer has none listed in the 2 test files; not verified which files they cover).

## Outcome (0.1.1)

1. Done: `ci.yml`, `format:check`, `--max-warnings 0`, `no-warning-comments` rule, `.nvmrc` (22.18.0), `engines`.
2. Done: README (pnpm, Vite 8, scripts) and CLAUDE.md line.
3. Done: `InfoPage` (`src/views/Info/InfoPage`) used by the three legal pages.
4. Not done: `@sito/ui` 0.11.0 does not export `classNames` (only an internal util), so `src/lib/classNames.ts` stays (3 importers, not 1). Revisit when `@sito/ui` exports it.
5. Auth form block left (only two uses). `Routes.tsx` had one route list, not two; the repeated feature-gated routes now come from `src/views/routes/gatedRoutes.ts`; `src/__tests__/Routes.test.tsx` lists every path.
6. Done: tests for `storage.ts`, `dates.ts`, `cycle.ts` and `PredictionCard/utils.ts`.
