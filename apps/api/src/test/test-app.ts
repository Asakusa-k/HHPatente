import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { createApp } from "../app";
import { DB_CASING, type Db } from "../db/client";
import { seedSampleContent } from "../db/sample-content";
import * as schema from "../db/schema";
import { env } from "../env";
import { createAuth } from "../lib/auth";

const MIGRATIONS_FOLDER = fileURLToPath(new URL("../../drizzle", import.meta.url));

/** The real app on an in-memory Postgres (PGlite) with migrations and sample content applied. */
export async function createTestApp() {
  const client = new PGlite();
  const pglite = drizzle({ client, schema, casing: DB_CASING });
  await migrate(pglite, { migrationsFolder: MIGRATIONS_FOLDER });
  const db = pglite as unknown as Db;
  await seedSampleContent(db);
  const auth = createAuth(db, env);
  return { app: createApp({ db, auth }), db, close: () => client.close() };
}
