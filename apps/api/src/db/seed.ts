import { env } from "../env";
import { createDb } from "./client";
import { seedSampleContent } from "./sample-content";

const { db, pool } = createDb(env.DATABASE_URL);
try {
  await seedSampleContent(db);
  console.log("Sample content seeded.");
} finally {
  await pool.end();
}
