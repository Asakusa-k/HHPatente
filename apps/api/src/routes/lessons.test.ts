import type {
  Chapter,
  Lesson,
  LessonQuiz,
  LessonStatus,
  LessonVideo,
  SessionResult,
} from "@hhpatente/shared";
import { eq } from "drizzle-orm";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  chapterLessons,
  chapterLicences,
  chapters,
  chapterTranslations,
  questions,
  users,
} from "../db/schema";
import { videoToken } from "../lib/lessons";
import { createTestApp } from "../test/test-app";

let ctx: Awaited<ReturnType<typeof createTestApp>>;
let first: Chapter;
let second: Chapter;

const SECRET = "test-secret-that-is-at-least-32-characters-long";

beforeAll(async () => {
  ctx = await createTestApp();
  // The sample content has one chapter; add a second one so lessons have an order.
  const [row] = await ctx.db
    .insert(chapters)
    .values({ slug: "test-second-chapter" })
    .returning({ id: chapters.id });
  const chapterId = row?.id ?? 0;
  await ctx.db.insert(chapterLicences).values({ chapterId, licence: "B", position: 2 });
  await ctx.db.insert(chapterTranslations).values({ chapterId, locale: "it", title: "Secondo" });
  await ctx.db.insert(questions).values({ chapterId, textIt: "Seconda domanda.", answer: true });

  const list = (await request(ctx.app).get("/v1/licences/B/chapters")).body as Chapter[];
  [first, second] = list as [Chapter, Chapter];
  // Lesson 1 has a video on our server.
  await ctx.db
    .insert(chapterLessons)
    .values({ chapterId: first.id, locale: "it", body: "Testo.", videoKey: "test/lesson-1" });
});

afterAll(async () => {
  await ctx.close();
});

/** Answer every question of a lesson quiz, `right` of them correctly, and finish it. */
async function takeQuiz(
  agent: Awaited<ReturnType<typeof ctx.learner>>,
  quiz: LessonQuiz,
  right: number,
) {
  for (const [i, q] of quiz.questions.entries()) {
    await agent
      .put(`/v1/sessions/${quiz.sessionId}/answers/${q.id}`)
      .send({ answer: i < right ? q.answer : !q.answer, position: i + 1 })
      .expect(200);
  }
  return (await agent.post(`/v1/sessions/${quiz.sessionId}/finish`).expect(200))
    .body as SessionResult;
}

describe("lesson videos and quizzes", () => {
  it("needs the licence unlocked", async () => {
    await request(ctx.app).get("/v1/licences/B/lessons").expect(401);
    const locked = await ctx.learner("no-access@example.com", []);
    await locked.get("/v1/licences/B/lessons").expect(402);
    await locked.get(`/v1/licences/B/chapters/${first.id}/video`).expect(402);
  });

  it("walks a learner through video, quiz and the next lesson", async () => {
    const agent = await ctx.learner("lessons@example.com");

    let statuses = (await agent.get("/v1/licences/B/lessons").expect(200)).body as LessonStatus[];
    expect(statuses).toEqual([
      {
        chapterId: first.id,
        position: 1,
        hasStream: true,
        watched: false,
        passed: false,
        bestScore: null,
        locked: false,
      },
      {
        chapterId: second.id,
        position: 2,
        hasStream: false,
        watched: false,
        passed: false,
        bestScore: null,
        locked: true,
      },
    ]);

    // The second lesson is locked: no quiz and no video yet.
    await agent.post(`/v1/licences/B/chapters/${second.id}/lesson-quiz`).expect(403);
    const lesson2 = (await agent.get(`/v1/licences/B/chapters/${second.id}/lesson`).expect(200))
      .body as Lesson;
    expect(lesson2.status.locked).toBe(true);

    // The first lesson's quiz opens only after the video.
    await agent.post(`/v1/licences/B/chapters/${first.id}/lesson-quiz`).expect(409);

    const video = (await agent.get(`/v1/licences/B/chapters/${first.id}/video`).expect(200))
      .body as LessonVideo;
    expect(video.url).toMatch(
      /^http:\/\/localhost:4000\/videos\/[\w-]+\.\d+\.[\w-]+\/index\.m3u8$/,
    );
    const path = new URL(video.url).pathname;
    const master = await request(ctx.app).get(path).expect(200);
    expect(master.headers["content-type"]).toContain("application/vnd.apple.mpegurl");
    expect(master.text).toContain("360p/index.m3u8");
    expect(master.headers["cache-control"]).toBe("private, no-cache");
    // The dashboard (another origin) can read it.
    expect(master.headers["cross-origin-resource-policy"]).toBe("cross-origin");
    // Quality levels and segments load under the same token.
    const base = path.replace(/index\.m3u8$/, "");
    await request(ctx.app).get(`${base}360p/index.m3u8`).expect(200);
    const segment = await request(ctx.app).get(`${base}360p/seg000.ts`).expect(200);
    expect(segment.headers["content-type"]).toContain("video/mp2t");
    await request(ctx.app).get(`${base}360p/missing.ts`).expect(404);

    await agent.post(`/v1/licences/B/chapters/${first.id}/watched`).expect(204);

    // Failing the quiz keeps the next lesson locked.
    const attempt1 = (
      await agent.post(`/v1/licences/B/chapters/${first.id}/lesson-quiz`).expect(201)
    ).body as LessonQuiz;
    expect(attempt1.passPercent).toBe(80);
    expect(attempt1.questions).toHaveLength(2);
    const failed = await takeQuiz(agent, attempt1, 1);
    expect(failed).toEqual({ questionCount: 2, answered: 2, errorCount: 1, passed: false });
    statuses = (await agent.get("/v1/licences/B/lessons").expect(200)).body as LessonStatus[];
    expect(statuses[0]).toMatchObject({ watched: true, passed: false, bestScore: 50 });
    expect(statuses[1]?.locked).toBe(true);

    // Only the quiz's own questions can be answered.
    const attempt2 = (
      await agent.post(`/v1/licences/B/chapters/${first.id}/lesson-quiz`).expect(201)
    ).body as LessonQuiz;
    const [otherQuestion] = await ctx.db
      .select({ id: questions.id })
      .from(questions)
      .where(eq(questions.chapterId, second.id));
    await agent
      .put(`/v1/sessions/${attempt2.sessionId}/answers/${otherQuestion?.id}`)
      .send({ answer: true, position: 1 })
      .expect(404);

    const passed = await takeQuiz(agent, attempt2, 2);
    expect(passed.passed).toBe(true);
    statuses = (await agent.get("/v1/licences/B/lessons").expect(200)).body as LessonStatus[];
    expect(statuses[0]).toMatchObject({ passed: true, bestScore: 100 });
    expect(statuses[1]?.locked).toBe(false);

    // Lesson 2 has no server video, so its quiz opens straight away.
    await agent.post(`/v1/licences/B/chapters/${second.id}/lesson-quiz`).expect(201);
    await agent.get(`/v1/licences/B/chapters/${second.id}/video`).expect(404);
  });

  it("lets admins open every lesson", async () => {
    const admin = await ctx.learner("lesson-admin@example.com", []);
    await ctx.db.update(users).set({ role: "admin" }).where(eq(users.id, admin.userId));
    const statuses = (await admin.get("/v1/licences/B/lessons").expect(200)).body as LessonStatus[];
    expect(statuses.every((s) => !s.locked)).toBe(true);
    await admin.post(`/v1/licences/B/chapters/${first.id}/lesson-quiz`).expect(201);
  });

  it("refuses lesson sessions through the generic sessions API", async () => {
    const agent = await ctx.learner("sneaky@example.com");
    await agent
      .post("/v1/sessions")
      .send({ licence: "B", mode: "lesson", chapterId: first.id, questionCount: 1 })
      .expect(400);
  });

  it("rejects expired, forged and escaping video links", async () => {
    const past = new Date(Date.now() - 1000);
    await request(ctx.app)
      .get(`/videos/${videoToken(SECRET, "test/lesson-1", past)}/index.m3u8`)
      .expect(403);
    const future = new Date(Date.now() + 60_000);
    const forged = videoToken(
      "another-secret-that-is-at-least-32-characters",
      "test/lesson-1",
      future,
    );
    await request(ctx.app).get(`/videos/${forged}/index.m3u8`).expect(403);
    const good = videoToken(SECRET, "test/lesson-1", future);
    await request(ctx.app).get(`/videos/${good}/..%2F..%2Fvideos.ts`).expect(404);
    await request(ctx.app).get(`/videos/${good}/.hidden`).expect(404);
  });
});
