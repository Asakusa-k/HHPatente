import {
  ACCESS_PRODUCT_IDS,
  type Access,
  type AdminUser,
  adminUserSchema,
  type Chapter,
  type Lesson,
} from "@hhpatente/shared";
import { eq } from "drizzle-orm";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { users } from "../db/schema";
import { grantAccess } from "../lib/access";
import { createTestApp, TEST_WEBHOOK_AUTH } from "../test/test-app";

let ctx: Awaited<ReturnType<typeof createTestApp>>;
let chapter: Chapter;

const DAY_MS = 24 * 60 * 60 * 1000;

beforeAll(async () => {
  ctx = await createTestApp();
  chapter = (
    (await request(ctx.app).get("/v1/licences/B/chapters")).body as Chapter[]
  )[0] as Chapter;
});

afterAll(async () => {
  await ctx.close();
});

let eventCounter = 0;
function purchaseEvent(appUserId: string, overrides: Record<string, unknown> = {}) {
  eventCounter += 1;
  return {
    api_version: "1.0",
    event: {
      id: `evt-${eventCounter}`,
      type: "NON_RENEWING_PURCHASE",
      app_user_id: appUserId,
      original_app_user_id: appUserId,
      aliases: [appUserId],
      product_id: ACCESS_PRODUCT_IDS.B,
      purchased_at_ms: Date.now(),
      expiration_at_ms: null,
      store: "RC_BILLING",
      environment: "SANDBOX",
      transaction_id: `tx-${eventCounter}`,
      ...overrides,
    },
  };
}

function webhook(body: object, auth = TEST_WEBHOOK_AUTH) {
  return request(ctx.app).post("/v1/webhooks/revenuecat").set("Authorization", auth).send(body);
}

async function accessOf(agent: Awaited<ReturnType<typeof ctx.learner>>) {
  return (await agent.get("/v1/me/access").expect(200)).body as Access;
}

describe("locked content", () => {
  it("keeps the chapter list public but locks study content per licence", async () => {
    await request(ctx.app).get("/v1/licences/B/chapters").expect(200);
    await request(ctx.app).get(`/v1/licences/B/chapters/${chapter.id}/questions`).expect(401);

    const learner = await ctx.learner("locked@example.com", []);
    const locked = { error: "locked", licence: "B" };
    for (const path of [
      `/v1/licences/B/chapters/${chapter.id}/questions`,
      `/v1/licences/B/chapters/${chapter.id}/lesson`,
      "/v1/licences/B/exam",
      "/v1/licences/B/signs",
      "/v1/licences/B/mistakes",
    ]) {
      expect((await learner.get(path).expect(402)).body).toEqual(locked);
    }
    const start = await learner
      .post("/v1/sessions")
      .send({ licence: "B", mode: "exam", questionCount: 30 })
      .expect(402);
    expect(start.body).toEqual(locked);
    expect(await accessOf(learner)).toEqual({ allLicences: false, licences: [] });
  });

  it("unlocks only the licence that was given", async () => {
    const learner = await ctx.learner("only-c@example.com", ["C"]);
    await learner.get("/v1/licences/B/exam").expect(402);
    const access = await accessOf(learner);
    expect(access.licences.map((a) => a.licence)).toEqual(["C"]);
  });

  it("lets admins open every licence", async () => {
    const admin = await ctx.learner("boss@example.com", []);
    await ctx.db.update(users).set({ role: "admin" }).where(eq(users.id, admin.userId));
    await admin.get(`/v1/licences/B/chapters/${chapter.id}/questions`).expect(200);
    expect((await accessOf(admin)).allLicences).toBe(true);
  });
});

describe("RevenueCat webhook", () => {
  it("rejects a wrong authorization header", async () => {
    await webhook(purchaseEvent("nobody"), "wrong").expect(401);
  });

  it("unlocks a licence for 30 days, ignores repeats and stacks a second purchase", async () => {
    const learner = await ctx.learner("buyer@example.com", []);
    const first = purchaseEvent(learner.userId);
    await webhook(first).expect(200);
    expect((await webhook(first).expect(200)).body).toMatchObject({ duplicate: true });

    let access = await accessOf(learner);
    expect(access.licences).toHaveLength(1);
    const until = new Date(access.licences[0]?.expiresAt ?? 0).getTime();
    expect(Math.round((until - Date.now()) / DAY_MS)).toBe(30);
    await learner.get(`/v1/licences/B/chapters/${chapter.id}/questions`).expect(200);

    await webhook(purchaseEvent(learner.userId)).expect(200);
    access = await accessOf(learner);
    const stacked = new Date(access.licences[0]?.expiresAt ?? 0).getTime();
    expect(Math.round((stacked - Date.now()) / DAY_MS)).toBe(60);
  });

  it("takes access away on a refund", async () => {
    const learner = await ctx.learner("refund@example.com", []);
    const purchase = purchaseEvent(learner.userId);
    await webhook(purchase).expect(200);
    await webhook(
      purchaseEvent(learner.userId, {
        type: "CANCELLATION",
        cancel_reason: "CUSTOMER_SUPPORT",
        transaction_id: purchase.event.transaction_id,
      }),
    ).expect(200);
    expect((await accessOf(learner)).licences).toEqual([]);
  });

  it("acknowledges purchases it can't match to a user or licence", async () => {
    const res = await webhook(purchaseEvent("$RCAnonymousID:abc")).expect(200);
    expect(res.body).toMatchObject({ unmatched: true });
    const learner = await ctx.learner("odd-product@example.com", []);
    await webhook(purchaseEvent(learner.userId, { product_id: "something_else" })).expect(200);
    expect((await accessOf(learner)).licences).toEqual([]);
  });
});

describe("admin access tools and lessons", () => {
  let admin: Awaited<ReturnType<typeof ctx.learner>>;

  beforeAll(async () => {
    admin = await ctx.learner("teacher@example.com", []);
    await ctx.db.update(users).set({ role: "admin" }).where(eq(users.id, admin.userId));
  });

  it("gives and takes back access", async () => {
    const learner = await ctx.learner("support@example.com", []);
    const given = await admin
      .post(`/v1/admin/users/${learner.userId}/access`)
      .send({ licence: "AM", days: 7 })
      .expect(200);
    expect(given.body).toHaveLength(1);
    const list = await admin.get("/v1/admin/users").expect(200);
    const row = (list.body as { id: string; access: unknown[] }[]).find(
      (u) => u.id === learner.userId,
    );
    expect(row?.access).toHaveLength(1);

    await admin
      .post(`/v1/admin/users/${learner.userId}/access/revoke`)
      .send({ licence: "AM" })
      .expect(200);
    expect((await accessOf(learner)).licences).toEqual([]);
  });

  it("tells admins what is paid, what was given and what has ended", async () => {
    const learner = await ctx.learner("history@example.com", ["B", "C"]);
    await webhook(purchaseEvent(learner.userId)).expect(200); // B again, paid this time
    const past = new Date(Date.now() - 40 * DAY_MS);
    await grantAccess(ctx.db, {
      userId: learner.userId,
      licence: "D",
      days: 30,
      source: "admin",
      from: past,
    });
    await admin
      .post(`/v1/admin/users/${learner.userId}/access/revoke`)
      .send({ licence: "C" })
      .expect(200);

    const list = adminUserSchema
      .array()
      .parse((await admin.get("/v1/admin/users").expect(200)).body);
    const row = list.find((u) => u.id === learner.userId);
    expect(row?.access).toEqual([{ licence: "B", expiresAt: expect.any(String), paid: true }]);
    const days = (new Date(row?.access[0]?.expiresAt ?? 0).getTime() - Date.now()) / DAY_MS;
    expect(Math.round(days)).toBe(60);
    expect(row?.endedAccess.map((e) => e.licence)).toEqual(["C", "D"]);
    const ended = new Date(row?.endedAccess[1]?.endedAt ?? 0).getTime();
    expect(Math.round((Date.now() - ended) / DAY_MS)).toBe(10);
    // Someone who never had access has neither.
    const none = await ctx.learner("never@example.com", []);
    const again = (await admin.get("/v1/admin/users")).body as AdminUser[];
    expect(again.find((u) => u.id === none.userId)).toMatchObject({ access: [], endedAccess: [] });
  });

  it("saves lessons per language and serves them with the Italian text and video", async () => {
    await admin
      .put(`/v1/admin/chapters/${chapter.id}/lessons/it`)
      .send({ body: "## Strada\n\nLa **carreggiata**.", videoUrl: "https://example.com/v/it" })
      .expect(200);
    await admin
      .put(`/v1/admin/chapters/${chapter.id}/lessons/ur`)
      .send({ body: "سڑک", videoUrl: null })
      .expect(200);
    await admin
      .put(`/v1/admin/chapters/${chapter.id}/lessons/en`)
      .send({ body: "Road", videoUrl: "http://insecure.example.com" })
      .expect(400);

    const learner = await ctx.learner("reading@example.com", ["B"]);
    const res = await learner
      .get(`/v1/licences/B/chapters/${chapter.id}/lesson?locale=ur`)
      .expect(200);
    expect(res.body as Lesson).toMatchObject({
      chapterId: chapter.id,
      licence: "B",
      position: 1,
      bodyIt: "## Strada\n\nLa **carreggiata**.",
      body: "سڑک",
      videoUrl: "https://example.com/v/it",
    });

    const versions = await admin.get(`/v1/admin/chapters/${chapter.id}/lessons`).expect(200);
    expect((versions.body as { locale: string }[]).map((v) => v.locale).sort()).toEqual([
      "it",
      "ur",
    ]);

    // Empty text and no video removes that language version.
    await admin
      .put(`/v1/admin/chapters/${chapter.id}/lessons/ur`)
      .send({ body: "", videoUrl: null })
      .expect(200);
    const after = await learner.get(`/v1/licences/B/chapters/${chapter.id}/lesson?locale=ur`);
    expect((after.body as Lesson).body).toBeNull();
  });
});
