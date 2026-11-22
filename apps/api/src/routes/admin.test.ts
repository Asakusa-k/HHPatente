import {
  type AdminStats,
  type AdminUser,
  type Chapter,
  examSchema,
  type QuizQuestion,
  type Sign,
} from "@hhpatente/shared";
import { eq } from "drizzle-orm";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { questions as questionsTable, users } from "../db/schema";
import { grantAccess } from "../lib/access";
import { createTestApp } from "../test/test-app";

let ctx: Awaited<ReturnType<typeof createTestApp>>;
let chapter: Chapter;
let questions: QuizQuestion[];
/** A learner with every licence unlocked, for reading content. */
let reader: Awaited<ReturnType<typeof ctx.learner>>;

async function agentFor(email: string, role: "student" | "admin" = "student") {
  const agent = request.agent(ctx.app);
  await agent
    .post("/api/auth/sign-up/email")
    .send({ email, password: "correct-horse-1", name: email.split("@")[0] })
    .expect(200);
  if (role === "admin") await ctx.db.update(users).set({ role }).where(eq(users.email, email));
  else {
    const [user] = await ctx.db.select({ id: users.id }).from(users).where(eq(users.email, email));
    await grantAccess(ctx.db, { userId: user?.id ?? "", licence: "B", days: 30, source: "admin" });
  }
  return agent;
}

beforeAll(async () => {
  ctx = await createTestApp();
  chapter = (
    (await request(ctx.app).get("/v1/licences/B/chapters")).body as Chapter[]
  )[0] as Chapter;
  reader = await ctx.learner("reader@example.com");
  questions = (await reader.get(`/v1/licences/B/chapters/${chapter?.id}/questions`))
    .body as QuizQuestion[];
});

afterAll(async () => {
  await ctx.close();
});

describe("admin access", () => {
  it("refuses signed-out users and students", async () => {
    await request(ctx.app).get("/v1/admin/stats").expect(401);
    const student = await agentFor("student@example.com");
    await student.get("/v1/admin/stats").expect(403);
  });
});

describe("admin content", () => {
  it("reports content and translation coverage per licence", async () => {
    const admin = await agentFor("stats@example.com", "admin");
    const stats = (await admin.get("/v1/admin/stats").expect(200)).body as AdminStats;
    expect(stats.licences).toEqual([
      {
        licence: "B",
        chapters: 1,
        questions: 2,
        translated: { en: 2, pa: 2, ur: 2, hi: 2, ps: 2 },
      },
    ]);
    expect(stats.users).toBeGreaterThan(0);
  });

  it("saves, replaces and removes a question translation", async () => {
    const admin = await agentFor("translator@example.com", "admin");
    const id = questions[0]?.id;
    await admin
      .put(`/v1/admin/questions/${id}/translations/en`)
      .send({ text: "New English text", explanation: "Why it is true" })
      .expect(200);
    let res = await reader.get(`/v1/licences/B/chapters/${chapter.id}/questions?locale=en`);
    expect((res.body as QuizQuestion[])[0]).toMatchObject({
      translation: "New English text",
      explanation: "Why it is true",
    });

    await admin.delete(`/v1/admin/questions/${id}/translations/en`).expect(204);
    res = await reader.get(`/v1/licences/B/chapters/${chapter.id}/questions?locale=en`);
    expect((res.body as QuizQuestion[])[0]?.translation).toBeNull();
  });

  it("protects the Ministry's Italian text but allows an Italian explanation", async () => {
    const admin = await agentFor("italian@example.com", "admin");
    const id = questions[1]?.id;
    await admin.put(`/v1/admin/questions/${id}/translations/it`).send({ text: "x" }).expect(400);
    await admin
      .put(`/v1/admin/questions/${id}/translations/it`)
      .send({ explanation: "La banchina è esterna alla carreggiata." })
      .expect(200);
    const res = await reader.get(`/v1/licences/B/chapters/${chapter.id}/questions?locale=it`);
    expect((res.body as QuizQuestion[])[1]?.explanation).toBe(
      "La banchina è esterna alla carreggiata.",
    );
  });

  it("translates chapter titles but keeps the official Italian title", async () => {
    const admin = await agentFor("chapters@example.com", "admin");
    await admin
      .put(`/v1/admin/chapters/${chapter.id}/translations/en`)
      .send({ title: "Road definitions" })
      .expect(200);
    await admin
      .put(`/v1/admin/chapters/${chapter.id}/translations/it`)
      .send({ title: "x" })
      .expect(400);
    const res = await request(ctx.app).get("/v1/licences/B/chapters?locale=en");
    expect((res.body as Chapter[])[0]?.title).toBe("Road definitions");
  });
});

describe("admin users", () => {
  it("lists users with their progress and manages roles", async () => {
    const admin = await agentFor("boss@example.com", "admin");
    const learner = await agentFor("busy@example.com");
    const created = await learner
      .post("/v1/sessions")
      .send({ licence: "B", mode: "exam", questionCount: 2 })
      .expect(201);
    await learner
      .put(`/v1/sessions/${created.body.id}/answers/${questions[0]?.id}`)
      .send({ answer: true, position: 1 })
      .expect(200);
    await learner.post(`/v1/sessions/${created.body.id}/finish`).expect(200);

    const list = (await admin.get("/v1/admin/users").expect(200)).body as AdminUser[];
    const busy = list.find((u) => u.email === "busy@example.com");
    expect(busy).toMatchObject({
      role: "student",
      answers: 1,
      correctAnswers: 1,
      examsTaken: 1,
      examsPassed: 1,
    });
    expect(busy?.lastActivity).toBeTruthy();

    await admin.put(`/v1/admin/users/${busy?.id}/role`).send({ role: "admin" }).expect(200);
    const me = list.find((u) => u.email === "boss@example.com");
    await admin.put(`/v1/admin/users/${me?.id}/role`).send({ role: "student" }).expect(400);
  });
});

describe("signs gallery and short quizzes", () => {
  it("groups true statements by sign image", async () => {
    await ctx.db
      .update(questionsTable)
      .set({ imageKey: "official/test-sign.jpg" })
      .where(eq(questionsTable.id, questions[0]?.id ?? 0));
    const res = await reader.get("/v1/licences/B/signs?locale=ur").expect(200);
    const signs = res.body as Sign[];
    expect(signs).toHaveLength(1);
    expect(signs[0]).toMatchObject({ imageKey: "official/test-sign.jpg", chapterPosition: 1 });
    expect(signs[0]?.statements[0]?.translation).toBeTruthy();
  });

  it("draws a shorter quiz when asked", async () => {
    const res = await reader.get("/v1/licences/B/exam?count=1").expect(200);
    expect(examSchema.parse(res.body).questions).toHaveLength(1);
  });
});
