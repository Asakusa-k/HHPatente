# H&H Patente

A learning platform for the Italian driving licence theory exam (patente B): a public website, a
dashboard, iOS/Android apps and one API. Code, comments and docs are in English.

**Languages:** the audience is mainly South Asian and Afghan learners in Italy. The app supports
six languages: **Italian, English, Punjabi (Gurmukhi), Urdu, Hindi (Devanagari) and Pashto**. Urdu
and Pashto are written right-to-left (`isRtl()` in `@hhpatente/shared`). Exam questions are always
shown in Italian (that is how the real exam is set), with the translation and explanation in the
learner's chosen language. Every UI string exists in all six. Never hard-code user-facing text in
one language, and build layouts that work right-to-left. New locales are appended to `LOCALES`
(the order is mirrored by a Postgres enum).

## Layout

pnpm workspace + Turborepo. Package names use the `@hhpatente/` scope.

| Path                | Package                | What it is                                                                                       |
| ------------------- | ---------------------- | ------------------------------------------------------------------------------------------------ |
| `apps/api`          | `@hhpatente/api`       | Express 5 REST API (TypeScript, Zod, pino). Port 4000.                                           |
| `apps/web`          | `@hhpatente/web`       | Public website. React Router framework mode with SSR (SEO). Port 5173.                           |
| `apps/dashboard`    | `@hhpatente/dashboard` | Logged-in dashboard. React Router framework mode, SPA (`ssr: false`), TanStack Query. Port 5174. |
| `apps/mobile`       | `@hhpatente/mobile`    | Expo SDK 58 app with Expo Router. Read `apps/mobile/CLAUDE.md` before touching it.               |
| `packages/shared`   | `@hhpatente/shared`    | Zod schemas, inferred types and domain rules (e.g. `EXAM_RULES`) used by every app.              |
| `packages/tsconfig` | `@hhpatente/tsconfig`  | Shared tsconfig presets (`base`, `node`, `react-router`).                                        |
| `brand`             | —                      | Logo (SVG/PNG, navy + white), app icons, brand colours. See `brand/README.md`.                   |

## Commands (run from the repo root)

```bash
pnpm install            # install everything (only ever from the root)
pnpm dev                # all apps via Turborepo
pnpm dev:web            # website + API   (also dev:dashboard, dev:api, dev:mobile)
pnpm lint               # Biome lint + format check for the whole repo
pnpm format             # Biome autofix + format
pnpm typecheck          # tsc in every package
pnpm test               # Vitest in packages that have tests
pnpm build              # production builds
pnpm check              # lint + typecheck + test, run this before saying a task is done
```

Run a script in one package: `pnpm --filter @hhpatente/api <script>`.
Add a dependency to one package: `pnpm --filter @hhpatente/web add <pkg>`. For the mobile app use
`pnpm expo install <pkg>` inside `apps/mobile` instead.

## Conventions

- **Shared code goes in `packages/shared`.** API request/response shapes are Zod schemas there; the API
  validates with them and clients import the inferred types. Never redefine a type that exists there.
- **Internal packages ship TypeScript source** (`"exports": { ".": "./src/index.ts" }`), no build step.
  Vite, Metro and tsx consume the source directly; the API's tsdown build bundles them (`noExternal`).
- **Versions:** shared dependency versions live in the `catalog:` in `pnpm-workspace.yaml`. Use
  `"catalog:"` in package.json for anything listed there. React and TypeScript follow what the Expo SDK
  pins (currently React 19.3.0, TypeScript 6.0), so there is exactly one React copy in the repo.
- **pnpm 11 security defaults:** dependency install scripts are blocked unless listed in `allowBuilds`
  in `pnpm-workspace.yaml`, and very new releases are held back by `minimumReleaseAge`.
- **Lint/format is Biome only** (`biome.json`); no ESLint or Prettier. 2 spaces, double quotes,
  100 columns.
- **Env vars:** each app has a committed `.env.example`; real `.env` files are gitignored. Browser apps
  read `VITE_*`, the mobile app reads `EXPO_PUBLIC_*`. The API parses its env with Zod in
  `apps/api/src/env.ts`; add new variables there.
- **API structure:** `src/app.ts` builds the Express app (testable with supertest), `src/index.ts`
  starts it. Routers in `src/routes/`, versioned under `/v1`. Throw `HttpError` for expected errors;
  Zod errors become 400s in `src/middleware/error-handler.ts`.
- **React Router apps:** routes are registered in `app/routes.ts`; route modules use the generated
  `./+types/<route>` types (`react-router typegen`). See `.claude/skills/react-router/`.

## Database and auth

- **Postgres 18 + Drizzle ORM** in `apps/api/src/db/`. Schema files: `schema/auth.ts` (Better Auth
  tables), `schema/content.ts` (chapters, questions, translations), `schema/progress.ts` (quiz
  sessions and answers). Drizzle uses `casing: "snake_case"`: write camelCase in TypeScript, columns
  are snake_case.
- **Changing the schema:** edit `schema/*.ts`, run `pnpm db:generate --name <what>`, review the SQL in
  `apps/api/drizzle/`, then `pnpm db:migrate`. Never edit an applied migration; add a new one.
- Schema rules: `bigint` identity primary keys for our tables (Better Auth tables use its text
  ids), index every foreign key, `timestamptz` only, Postgres enums for fixed value sets.
- **Content model:** the official Italian question text is `questions.text_it` (plus
  `explanation_it`); other languages go in `question_translations` (a check constraint forbids
  `it` there). Chapter titles in all five locales live in `chapter_translations`. A chapter can
  belong to several licences via `chapter_licences` (with its position in each syllabus).
- **Better Auth** (`apps/api/src/lib/auth.ts`): email + password, Google, Apple (each social provider
  turns on only when its env vars are set), Expo plugin for the mobile app. Routes live under
  `/api/auth/*`, mounted before `express.json()`. Protect API routes with `requireAuth(auth)` and
  read the user with `getSession(res)`. `role` (student/admin) cannot be set by clients.
  After changing auth options, run `pnpm --filter @hhpatente/api auth:generate` and merge the
  output (`.auth-schema.generated.ts`) into `schema/auth.ts` by hand.
- **Tests** run the real migrations on an in-memory PGlite database (`src/test/test-app.ts`), so
  they need no Docker. The local dev database is `docker-compose.yml` (port 5433).
- **Official content:** `pnpm content:import` downloads the Ministry's question lists (Portale
  dell'Automobilista PDFs, see `src/import/official/sources.ts`), parses them with `pdftohtml -xml`
  (needs poppler), stores images in `MEDIA_DIR` (served at `/media/<imageKey>`, content-hash names)
  and upserts chapters/questions by `ministerial_code` (`<source>:<number>`). Safe to re-run.
  Imported: AM, B, C, D (from the "Superiori" list) and CQC. In the Superiori list, topic codes
  1–4 mean the C family and 5–7 the D family (`superioriLicences` in `sources.ts`); chapters are
  shared by C and D, and `questions.licences` marks C-only / D-only statements, so always fetch
  questions through `/v1/licences/:licence/chapters/:id/questions`. The July 2024 A/B list
  (`ab2024`, MIT circular 19281) is imported but **inactive** (not in any syllabus) until the
  Ministry sets its exam start date; to switch, flip `active` on `b`/`ab2024` in `sources.ts` and
  re-run. Its figures are recovered from the current B list by wording (`figures.ts`); figures
  without a confident match are listed in `storage/official/ab2024-unmatched-figures.json`.
  `AB_2024_CHAPTERS` in `sources.ts` also records how many exam questions each chapter contributes. Only Italian is imported; translations into en/pa/ur/hi are our own work. The import removes the dev sample chapter.
- Never copy content, media, translations or artwork from other apps (e.g. the PBK reference app);
  only the Ministry's official lists and our own material go into the database.

## Plans

- `docs/website-plan.md`: website sections, pages and build order (proposal).

## Domain notes

- Licences covered: **AM, B (A uses the same exam), C, D and CQC (merci / persone)**. Each theory
  exam is a timed true/false (vero/falso) quiz; questions, time and allowed errors per licence are
  in `EXAM_RULES` in `packages/shared/src/exam.ts`. Always key logic by `LicenceCategory`, never
  assume Patente B.
