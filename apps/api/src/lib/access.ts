import type { AdminUser, LicenceAccess, LicenceCategory } from "@hhpatente/shared";
import { and, eq, gt, isNull, lte, max, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { licenceAccess } from "../db/schema";

const DAY_MS = 24 * 60 * 60 * 1000;

/** True when one of the user's access periods for the licence covers `now`. */
export async function hasLicenceAccess(
  db: Db,
  userId: string,
  licence: LicenceCategory,
  now = new Date(),
): Promise<boolean> {
  const [row] = await db
    .select({ id: licenceAccess.id })
    .from(licenceAccess)
    .where(
      and(
        eq(licenceAccess.userId, userId),
        eq(licenceAccess.licence, licence),
        isNull(licenceAccess.revokedAt),
        lte(licenceAccess.startsAt, now),
        gt(licenceAccess.expiresAt, now),
      ),
    )
    .limit(1);
  return Boolean(row);
}

/** Licences the user can open now, each with the end of its (possibly stacked) access. */
export async function activeAccess(
  db: Db,
  userId: string,
  now = new Date(),
): Promise<LicenceAccess[]> {
  const rows = await db
    .select({ licence: licenceAccess.licence, expiresAt: max(licenceAccess.expiresAt) })
    .from(licenceAccess)
    .where(
      and(
        eq(licenceAccess.userId, userId),
        isNull(licenceAccess.revokedAt),
        gt(licenceAccess.expiresAt, now),
      ),
    )
    .groupBy(licenceAccess.licence);
  // A licence whose only future period hasn't started yet isn't open now.
  const result: LicenceAccess[] = [];
  for (const row of rows) {
    if (row.expiresAt && (await hasLicenceAccess(db, userId, row.licence, now))) {
      result.push({ licence: row.licence, expiresAt: new Date(row.expiresAt).toISOString() });
    }
  }
  return result;
}

export type AccessSummary = Pick<AdminUser, "access" | "endedAccess">;

/** Open and ended access of every user who ever had any, for the admin user list. */
export async function accessByUser(db: Db, now = new Date()): Promise<Map<string, AccessSummary>> {
  const { userId, licence, startsAt, expiresAt, revokedAt, source } = licenceAccess;
  const at = now.toISOString();
  const running = sql`${revokedAt} is null and ${expiresAt} > ${at}::timestamptz`;
  const rows = await db
    .select({
      userId,
      licence,
      // Periods follow each other without gaps, so access is open once the first has started.
      openUntil: sql<string | null>`case
        when min(${startsAt}) filter (where ${running}) <= ${at}::timestamptz
        then max(${expiresAt}) filter (where ${running}) end`,
      paid: sql<boolean>`coalesce(bool_or(${source} = 'revenuecat') filter (where ${running}), false)`,
      endedAt: sql<string>`max(least(${revokedAt}, ${expiresAt}))`,
    })
    .from(licenceAccess)
    .groupBy(userId, licence)
    .orderBy(licence);

  const result = new Map<string, AccessSummary>();
  for (const row of rows) {
    const summary = result.get(row.userId) ?? { access: [], endedAccess: [] };
    result.set(row.userId, summary);
    if (row.openUntil) {
      const until = new Date(row.openUntil).toISOString();
      summary.access.push({ licence: row.licence, expiresAt: until, paid: row.paid });
    } else if (new Date(row.endedAt) <= now) {
      const endedAt = new Date(row.endedAt).toISOString();
      summary.endedAccess.push({ licence: row.licence, endedAt });
    }
  }
  return result;
}

interface Grant {
  userId: string;
  licence: LicenceCategory;
  days: number;
  source: "revenuecat" | "admin";
  /** When the purchase happened; defaults to now. */
  from?: Date;
  store?: string | null;
  transactionId?: string | null;
}

/**
 * Add `days` of access. If access is still running, the new period starts when it ends.
 * A repeated store transaction id is ignored (returns false).
 */
export async function grantAccess(db: Db, g: Grant): Promise<boolean> {
  const from = g.from ?? new Date();
  const [current] = await db
    .select({ end: max(licenceAccess.expiresAt) })
    .from(licenceAccess)
    .where(
      and(
        eq(licenceAccess.userId, g.userId),
        eq(licenceAccess.licence, g.licence),
        isNull(licenceAccess.revokedAt),
        gt(licenceAccess.expiresAt, from),
      ),
    );
  const startsAt = current?.end ? new Date(current.end) : from;
  const inserted = await db
    .insert(licenceAccess)
    .values({
      userId: g.userId,
      licence: g.licence,
      startsAt,
      expiresAt: new Date(startsAt.getTime() + g.days * DAY_MS),
      source: g.source,
      store: g.store ?? null,
      transactionId: g.transactionId ?? null,
    })
    .onConflictDoNothing({ target: licenceAccess.transactionId })
    .returning({ id: licenceAccess.id });
  return inserted.length > 0;
}

/** End a refunded purchase. */
export async function revokeTransaction(db: Db, transactionId: string): Promise<void> {
  await db
    .update(licenceAccess)
    .set({ revokedAt: new Date() })
    .where(and(eq(licenceAccess.transactionId, transactionId), isNull(licenceAccess.revokedAt)));
}

/** Take away all current and future access to a licence (admin action). */
export async function revokeLicence(
  db: Db,
  userId: string,
  licence: LicenceCategory,
): Promise<void> {
  await db
    .update(licenceAccess)
    .set({ revokedAt: new Date() })
    .where(
      and(
        eq(licenceAccess.userId, userId),
        eq(licenceAccess.licence, licence),
        isNull(licenceAccess.revokedAt),
        gt(licenceAccess.expiresAt, new Date()),
      ),
    );
}
