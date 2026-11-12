import { drizzle } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { Pool } from "pg";
import * as schema from "./schema";

/** Any Drizzle Postgres database with our schema: node-postgres in the app, PGlite in tests. */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

/** TypeScript camelCase fields map to snake_case columns. Use the same setting everywhere. */
export const DB_CASING = "snake_case";

export function createDb(connectionString: string) {
  const pool = new Pool({ connectionString, max: 10, idleTimeoutMillis: 30_000 });
  const db = drizzle({ client: pool, schema, casing: DB_CASING });
  return { db, pool };
}
