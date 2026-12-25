import type { Chapter, Lesson, LessonQuiz, LessonStatus, SessionResult } from "@hhpatente/shared";
import { eq } from "drizzle-orm";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  chapterLicences,
  chapters,
  chapterTranslations,
  chapterVideos,
  questions,
  users,
} from "../db/schema";
import { createTestApp } from "../test/test-app";

let ctx: Awaited<ReturnType<typeof createTestApp>>;
let first: Chapter;
let second: Chapter;

let parts: number[];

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
  // Lesson 1 has two video parts.
  const rows = await ctx.db
    .insert(chapterVideos)
    .values(
      [1, 2].map((position) => ({
        chapterId: first.id,
        locale: "ur" as const,
        position,
        title: `Part ${position}`,
        file: `b/chapter-01/part-${position}.mp4`,
        sizeBytes: 1000,
      })),
    )
    .returning({ id: chapterVideos.id });
  parts = rows.map((r) => r.id);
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

describe("lesson quizzes", () => {
  it("needs the licence unlocked", async () => {
    await request(ctx.app).get("/v1/licences/B/lessons").expect(401);
    const locked = await ctx.learner("no-access@example.com", []);
    await locked.get("/v1/licences/B/lessons").expect(402);
    await locked.post(`/v1/licences/B/chapters/${first.id}/lesson-quiz`).expect(402);
  });

  it("walks a learner through videos, quiz and the next lesson", async () => {
    const agent = await ctx.learner("lessons@example.com");

    let statuses = (await agent.get("/v1/licences/B/lessons").expect(200)).body as LessonStatus[];
    expect(statuses).toEqual([
      {
        chapterId: first.id,
        position: 1,
        hasVideos: true,
        watched: false,
        passed: false,
        bestScore: null,
        locked: false,
      },
      {
        chapterId: second.id,
        position: 2,
        hasVideos: false,
        watched: false,
        passed: false,
        bestScore: null,
        locked: true,
      },
    ]);

    // The second lesson is locked: no quiz yet.
    await agent.post(`/v1/licences/B/chapters/${second.id}/lesson-quiz`).expect(403);
    const lesson2 = (await agent.get(`/v1/licences/B/chapters/${second.id}/lesson`).expect(200))
      .body as Lesson;
    expect(lesson2.status.locked).toBe(true);

    // The first lesson's quiz opens only after all its video parts.
    await agent.post(`/v1/licences/B/chapters/${first.id}/lesson-quiz`).expect(409);

    // Watching one of two parts is not enough.
    const [part1, part2] = parts as [number, number];
    const watch = (id: number) =>
      agent.put(`/v1/videos/${id}/progress`).send({ positionSeconds: 60, completed: true });
    await watch(part1).expect(200);
    await agent
      .put(`/v1/videos/${part2}/progress`)
      .send({ positionSeconds: 30, completed: false })
      .expect(200);
    await agent.post(`/v1/licences/B/chapters/${first.id}/lesson-quiz`).expect(409);
    statuses = (await agent.get("/v1/licences/B/lessons").expect(200)).body as LessonStatus[];
    expect(statuses[0]?.watched).toBe(false);
    await watch(part2).expect(200);

    // Another learner's progress stays their own.
    const other = await ctx.learner("other-lessons@example.com");
    await other.post(`/v1/licences/B/chapters/${first.id}/lesson-quiz`).expect(409);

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

    // Lesson 2 has no videos, so its quiz opens straight away.
    await agent.post(`/v1/licences/B/chapters/${second.id}/lesson-quiz`).expect(201);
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
});
