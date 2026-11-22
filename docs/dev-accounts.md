# Local test accounts

These accounts exist only in the **local development database** (Postgres in `docker-compose.yml`,
data on the external SSD). They are not valid anywhere else; never create them in production.

| Email                     | Password        | Role    | Use                                                                                                                                |
| ------------------------- | --------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `learner1@hhpatente.test` | `patente2026`   | admin   | Dashboard (learning area + admin pages), mobile app                                                                                |
| `locked1@hhpatente.test`  | `locked-pass-1` | student | Learner without access, for testing the lock screen and test purchases (Patente B unlocked by a Test Store purchase on 2026-11-16) |

To recreate the account on a fresh database: sign up with these details in the dashboard
(http://localhost:5174) or the app, then run
`pnpm --filter @hhpatente/api make-admin learner1@hhpatente.test`.
