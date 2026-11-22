/**
 * Give an existing account the admin role (admins can't be created from the apps).
 *   pnpm --filter @hhpatente/api make-admin someone@example.com
 */
import { eq } from "drizzle-orm";
import { createDb } from "../db/client";
import { users } from "../db/schema";
import { env } from "../env";

const email = process.argv[2];
if (!email) {
  console.error("Usage: make-admin <email>");
  process.exit(1);
}
const { db, pool } = createDb(env.DATABASE_URL);
try {
  const updated = await db
    .update(users)
    .set({ role: "admin" })
    .where(eq(users.email, email.toLowerCase()))
    .returning({ email: users.email });
  console.log(updated.length ? `${email} is now an admin.` : `No account with email ${email}.`);
} finally {
  await pool.end();
}
