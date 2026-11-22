import { timingSafeEqual } from "node:crypto";
import { ACCESS_DAYS, licenceFromProductId } from "@hhpatente/shared";
import { inArray } from "drizzle-orm";
import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/client";
import { revenuecatEvents, users } from "../db/schema";
import { grantAccess, revokeTransaction } from "../lib/access";
import { logger } from "../lib/logger";

const DAY_MS = 24 * 60 * 60 * 1000;

/** The fields we use from RevenueCat's webhook event (it sends many more). */
const eventSchema = z.looseObject({
  id: z.string(),
  type: z.string(),
  app_user_id: z.string().nullish(),
  original_app_user_id: z.string().nullish(),
  aliases: z.array(z.string()).nullish(),
  product_id: z.string().nullish(),
  purchased_at_ms: z.number().nullish(),
  expiration_at_ms: z.number().nullish(),
  store: z.string().nullish(),
  transaction_id: z.string().nullish(),
  cancel_reason: z.string().nullish(),
});

const bodySchema = z.looseObject({ event: eventSchema });

/** Purchase events that give access. NON_RENEWING_PURCHASE is our 30-day pass. */
const GRANTS = new Set(["NON_RENEWING_PURCHASE", "INITIAL_PURCHASE", "RENEWAL"]);

function sameSecret(given: string | undefined, expected: string): boolean {
  const a = Buffer.from(given ?? "");
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * POST /v1/webhooks/revenuecat. RevenueCat calls this for every purchase, refund, etc. on any
 * platform; we turn purchases into access for our user (RevenueCat's app user id is our user
 * id). Repeated events are ignored. Unknown users and products are logged and acknowledged, so
 * RevenueCat doesn't retry them forever.
 */
export function revenuecatWebhookRouter(db: Db, secret: string | undefined) {
  const router = Router();

  router.post("/", async (req, res) => {
    if (!secret) {
      res.status(503).json({ error: "RevenueCat webhook not configured" });
      return;
    }
    if (!sameSecret(req.get("authorization"), secret)) {
      res.status(401).json({ error: "Bad authorization" });
      return;
    }
    const { event } = bodySchema.parse(req.body);

    const recorded = await db
      .insert(revenuecatEvents)
      .values({
        id: event.id,
        type: event.type,
        appUserId: event.app_user_id ?? null,
        payload: req.body,
      })
      .onConflictDoNothing()
      .returning({ id: revenuecatEvents.id });
    if (recorded.length === 0) {
      res.json({ ok: true, duplicate: true });
      return;
    }

    if (event.type === "CANCELLATION" && event.cancel_reason === "CUSTOMER_SUPPORT") {
      // A refund.
      if (event.transaction_id) await revokeTransaction(db, event.transaction_id);
      res.json({ ok: true });
      return;
    }
    if (!GRANTS.has(event.type)) {
      res.json({ ok: true, ignored: event.type });
      return;
    }

    const licence = event.product_id ? licenceFromProductId(event.product_id) : null;
    const candidates = [
      event.app_user_id,
      event.original_app_user_id,
      ...(event.aliases ?? []),
    ].filter((id): id is string => Boolean(id));
    const [user] = candidates.length
      ? await db.select({ id: users.id }).from(users).where(inArray(users.id, candidates))
      : [];
    if (!licence || !user) {
      logger.warn(
        { eventId: event.id, productId: event.product_id, appUserId: event.app_user_id },
        "RevenueCat purchase not matched to a licence and user",
      );
      res.json({ ok: true, unmatched: true });
      return;
    }

    const from = event.purchased_at_ms ? new Date(event.purchased_at_ms) : new Date();
    // Subscriptions carry their own end; our 30-day pass doesn't.
    const days =
      event.expiration_at_ms && event.purchased_at_ms
        ? (event.expiration_at_ms - event.purchased_at_ms) / DAY_MS
        : ACCESS_DAYS;
    await grantAccess(db, {
      userId: user.id,
      licence,
      days,
      source: "revenuecat",
      from,
      store: event.store ?? null,
      transactionId: event.transaction_id ?? event.id,
    });
    res.json({ ok: true });
  });

  return router;
}
