# H&H Patente

Learning platform for the Italian driving licence theory exam (patente B): website, dashboard,
mobile apps and API in one monorepo.

## Stack

- **Monorepo:** pnpm workspaces + Turborepo, Biome for lint/format
- **API:** Express 5, TypeScript, Zod, pino (`apps/api`)
- **Website:** React 19 + React Router (SSR) + Tailwind CSS 4 (`apps/web`)
- **Dashboard:** React 19 + React Router (SPA) + TanStack Query + Tailwind CSS 4 (`apps/dashboard`)
- **Mobile:** Expo SDK 58 + Expo Router (`apps/mobile`)
- **Shared:** Zod schemas, types and exam rules (`packages/shared`)

## Getting started

Requires Node 24+, pnpm 11 (`corepack enable` picks the right pnpm version) and Docker for the
local database (on this Mac: Colima, with `COLIMA_HOME` on the external SSD; start it with
`colima start`).

```bash
pnpm install
cp apps/api/.env.example apps/api/.env          # repeat for web, dashboard, mobile
# then set BETTER_AUTH_SECRET in apps/api/.env:  openssl rand -base64 32
pnpm db:up        # start Postgres 18 in Docker (port 5433)
pnpm db:migrate   # create the tables
pnpm content:import   # official Ministry questions for AM, B, C, D and CQC (needs: brew install poppler)
pnpm dev
```

| App       | URL                                                   |
| --------- | ----------------------------------------------------- |
| API       | http://localhost:4000/health                          |
| Website   | http://localhost:5173                                 |
| Dashboard | http://localhost:5174                                 |
| Mobile    | `pnpm dev:mobile`, then scan the QR code with Expo Go |

To test the mobile app on a phone, set `EXPO_PUBLIC_API_URL` in `apps/mobile/.env` to your
computer's LAN IP instead of `localhost`.

## Scripts

| Command                          | What it does                         |
| -------------------------------- | ------------------------------------ |
| `pnpm dev`                       | Run every app in dev mode            |
| `pnpm dev:web` / `dev:dashboard` | One web app plus the API             |
| `pnpm dev:api` / `dev:mobile`    | Only the API / only Metro            |
| `pnpm check`                     | Lint, typecheck and test everything  |
| `pnpm build`                     | Production builds                    |
| `pnpm format`                    | Auto-fix lint and formatting         |
| `pnpm db:up` / `db:down`         | Start / stop local Postgres          |
| `pnpm db:generate`               | Create a migration from schema edits |
| `pnpm db:migrate`                | Apply migrations                     |
| `pnpm db:studio`                 | Browse the database (Drizzle Studio) |

See [CLAUDE.md](CLAUDE.md) for conventions.
