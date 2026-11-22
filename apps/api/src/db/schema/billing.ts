import { sql } from "drizzle-orm";
import { bigint, check, index, jsonb, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { licenceEnum } from "./content";

export const ACCESS_SOURCES = ["revenuecat", "admin"] as const;
export const accessSourceEnum = pgEnum("access_source", ACCESS_SOURCES);

/**
 * A period during which a learner can open one licence. A purchase made while access is still
 * running starts when the current period ends, so days add up. Access is open when a row with
 * no `revokedAt` covers the current time.
 */
export const licenceAccess = pgTable(
  "licence_access",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    licence: licenceEnum().notNull(),
    startsAt: timestamp({ withTimezone: true }).notNull(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    source: accessSourceEnum().notNull(),
    /** Store that took the payment (APP_STORE, PLAY_STORE, RC_BILLING...), for purchases. */
    store: text(),
    /** Store transaction id; unique so a repeated webhook can't grant twice. */
    transactionId: text().unique(),
    /** Set when refunded or taken back by an admin. */
    revokedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index().on(t.userId, t.licence, t.expiresAt),
    check("licence_access_period", sql`${t.expiresAt} > ${t.startsAt}`),
  ],
);

/** Every RevenueCat webhook received (audit trail, and to ignore repeats by event id). */
export const revenuecatEvents = pgTable(
  "revenuecat_events",
  {
    id: text().primaryKey(),
    type: text().notNull(),
    appUserId: text(),
    payload: jsonb().notNull(),
    receivedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.appUserId)],
);
