// Entry point for the Better Auth CLI (`pnpm auth:generate`); the app builds its own instance.
import "./src/load-env";
import { createDb } from "./src/db/client";
import { env } from "./src/env";
import { createAuth } from "./src/lib/auth";

export const auth = createAuth(createDb(env.DATABASE_URL).db, env);
