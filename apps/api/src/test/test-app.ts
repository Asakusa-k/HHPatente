import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { LICENCE_CATEGORIES, type LicenceCategory } from "@hhpatente/shared";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import request from "supertest";
import { createApp } from "../app";
import { DB_CASING, type Db } from "../db/client";
import { seedSampleContent } from "../db/sample-content";
import * as schema from "../db/schema";
import { env } from "../env";
import { grantAccess } from "../lib/access";
import { createAuth } from "../lib/auth";

/** Authorization header value the test app expects on RevenueCat webhooks. */
export const TEST_WEBHOOK_AUTH = "test-revenuecat-webhook-secret";

const MIGRATIONS_FOLDER = fileURLToPath(new URL("../../drizzle", import.meta.url));

/**
 * The real app on an in-memory Postgres (PGlite) with migrations and sample content applied.
 * `videoDir` points the video routes at a test folder.
 */
export async function createTestApp({ videoDir }: { videoDir?: string } = {}) {
  const client = new PGlite();
  const pglite = drizzle({ client, schema, casing: DB_CASING });
  await migrate(pglite, { migrationsFolder: MIGRATIONS_FOLDER });
  const db = pglite as unknown as Db;
  await seedSampleContent(db);
  const auth = createAuth(db, env);
  const app = createApp({ db, auth, revenuecatWebhookAuth: TEST_WEBHOOK_AUTH, videoDir });

  /** A signed-in agent for a new learner, with `licences` unlocked (all by default). */
  async function learner(email: string, licences: readonly LicenceCategory[] = LICENCE_CATEGORIES) {
    const agent = request.agent(app);
    await agent
      .post("/api/auth/sign-up/email")
      .send({ email, password: "correct-horse-1", name: "Learner" })
      .expect(200);
    const me = await agent.get("/v1/me").expect(200);
    for (const licence of licences) {
      await grantAccess(db, { userId: me.body.id, licence, days: 30, source: "admin" });
    }
    return Object.assign(agent, { userId: me.body.id as string });
  }

  return { app, db, learner, close: () => client.close() };
}
