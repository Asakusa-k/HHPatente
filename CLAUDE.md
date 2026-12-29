# H&H Patente

A learning platform for the Italian driving licence theory exam (patente B): a public website, a
dashboard, iOS/Android apps and one API. Code, comments and docs are in English.

**Languages:** the audience is mainly South Asian and Afghan learners in Italy. The app supports
six languages: **Italian, English, Punjabi (Roman letters, as Pakistani learners write it), Urdu, Hindi (Devanagari) and Pashto**. Urdu
and Pashto are written right-to-left (`isRtl()` in `@hhpatente/shared`). Exam questions are always
shown in Italian (that is how the real exam is set), with the translation and explanation in the
learner's chosen language. Every UI string exists in all six. Never hard-code user-facing text in
one language, and build layouts that work right-to-left. New locales are appended to `LOCALES`
(the order is mirrored by a Postgres enum).

## Layout

pnpm workspace + Turborepo. Package names use the `@hhpatente/` scope.

| Path                | Package                | What it is                                                                                               |
| ------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------- |
| `apps/api`          | `@hhpatente/api`       | Express 5 REST API (TypeScript, Zod, pino). Port 4000.                                                   |
| `apps/web`          | `@hhpatente/web`       | Public website, informational only (no quizzes). React Router framework mode with SSR. Port 5173.        |
| `apps/dashboard`    | `@hhpatente/dashboard` | Web dashboard: same features as the mobile app, plus admin. React Router SPA, TanStack Query. Port 5174. |
| `apps/mobile`       | `@hhpatente/mobile`    | Expo SDK 58 app with Expo Router. Read `apps/mobile/CLAUDE.md` before touching it.                       |
| `packages/shared`   | `@hhpatente/shared`    | Zod schemas, inferred types and domain rules (e.g. `EXAM_RULES`) used by every app.                      |
| `packages/tsconfig` | `@hhpatente/tsconfig`  | Shared tsconfig presets (`base`, `node`, `react-router`).                                                |
| `brand`             | —                      | Logo (SVG/PNG, navy + white), app icons, brand colours. See `brand/README.md`.                           |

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
- **Progress API** (`src/routes/progress.ts`, sign-in required): `POST /v1/sessions` starts a quiz,
  `PUT /v1/sessions/:id/answers/:questionId` records an answer (scored on the server),
  `POST /v1/sessions/:id/finish` closes it (unanswered = mistakes; `passed` for exams), and
  `GET /v1/licences/:licence/mistakes` lists questions whose latest answer was wrong.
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
  `AB_2024_CHAPTERS` in `sources.ts` also records how many exam questions each chapter contributes. Only Italian is imported; translations into en/pa/ur/hi are our own work. They are in `apps/api/content/questions/` (B, C, CQC; loaded with `pnpm content:translations` in `apps/api`, see `docs/deploy.md`); Pashto waits for a native check. The import removes the dev sample chapter.
- Never copy content, media, translations or artwork from other apps (e.g. the PBK reference app);
  only the Ministry's official lists and our own material go into the database.

## Website vs apps

The website (`apps/web`) only informs, like the reference site: licences, exam rules, the
official chapter list, FAQ, the Italian A2 test (for the long-term EU residence permit; our A2
course is planned for the apps), books, contact. It has no quizzes or practice. Every "study" button
points to the apps (store links `VITE_APP_STORE_URL` / `VITE_PLAY_STORE_URL`, "coming soon"
until set) or the web dashboard (`VITE_DASHBOARD_URL`). The mobile app and the web dashboard do
the same thing with one account; a learner feature added to one belongs in the other too.

**Publishing the website:** it is a static site on Hostinger (hhpatente.com). With the local
API running (pages read chapter lists and counts at build time), run
`pnpm --filter @hhpatente/web build:hostinger`, then from `apps/web`:
`hostinger up build/client --domain hhpatente.com --dry-run`, check, and run it without
`--dry-run`. The Hostinger CLI is installed with Homebrew; sign in with `hostinger auth login`.
Each upload replaces all files on the site.

## Paid access and lessons

- **Online payments are hidden since 2026-12-29** (`ONLINE_PAYMENTS` in `packages/shared/src/access.ts`):
  an admin gives access on the Users page, and locked screens say "ask the admin". Don't show prices
  or buy buttons while it is off. The setup below is kept for later.
- Study content is paid **per licence, 30 days per purchase**, through RevenueCat (web, App
  Store, Google Play); see `docs/payments.md`. Our API keeps access in `licence_access` (from the
  RevenueCat webhook or an admin) and locks content with `requireLicence` (402 `locked`). The
  chapter list (`/v1/licences/:l/chapters`) and `/v1/stats` stay public for the website.
- Theory lessons live in `chapter_lessons` (per chapter and locale, Italian included; text in the
  Markdown subset parsed by `parseLesson` in `@hhpatente/shared`, plus an optional video URL).
  Admins edit them in the dashboard (Translations → Lesson). Lesson drafts need review by the
  instructor before learners rely on them.
- Lesson videos (the instructor's own, Urdu, for Patente B and C) are files in `VIDEO_DIR`
  (`<licence>/chapter-NN/*.mp4`), registered in `chapter_videos` by `pnpm content:videos`
  (order, pages and titles parsed from the file names in `src/import/video-files.ts`). The lesson
  response carries them with signed links that expire (`src/lib/video-links.ts`); `GET
  /v1/videos/:id` streams them with range support. Learners' place in each part is saved with
  `PUT /v1/videos/:id/progress` (`video_progress`, shared by dashboard and app; a watched part
  stays watched); `GET /v1/licences/:l/video-progress` counts watched parts per chapter. Resume
  and "watched" rules: `videoResumeAt` / `isVideoWatched` in `@hhpatente/shared`. The app plays
  them with `expo-video` (Picture in Picture on). Server steps: `docs/deploy.md`.
- **Lesson quizzes** (`docs/lesson-quizzes.md`): each theory lesson ends with a quiz (`lesson` quiz
  mode, `LESSON_QUIZ` in `packages/shared/src/lesson.ts`) that opens once every video part of the
  chapter is watched; passing it opens the next lesson (`LESSONS_IN_ORDER`). Scores are in
  `lesson_progress`. Dashboard only so far: the mobile app has the videos but not the quiz or the
  lesson order.

## Plans

- `docs/deploy.md`: the production server (169.58.127.143: API at api.hhpatente.com, dashboard at
  app.hhpatente.com, Docker + Caddy), how to deploy changes, backups.

- `docs/payments.md`: how unlocking works and the RevenueCat/store setup checklist.

- `docs/website-plan.md`: website sections, pages and build order (proposal).

## Domain notes

- Licences in the data: **AM, B (A uses the same exam), C, D and CQC (merci / persone)**. Learners
  are only offered **B, C and CQC** (`OFFERED_LICENCES` in `exam.ts`, since 2026-11-22); AM and D
  content stays in the database. Use `OFFERED_LICENCES` for anything a learner sees. Each theory
  exam is a timed true/false (vero/falso) quiz; questions, time and allowed errors per licence are
  in `EXAM_RULES` in `packages/shared/src/exam.ts`. Always key logic by `LicenceCategory`, never
  assume Patente B.
