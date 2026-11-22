import type { Chapter, Progress, QuizQuestion, SessionResult } from "@hhpatente/shared";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestApp } from "../test/test-app";

let ctx: Awaited<ReturnType<typeof createTestApp>>;
let questions: QuizQuestion[];

function signedInAgent(email: string) {
  return ctx.learner(email);
}

beforeAll(async () => {
  ctx = await createTestApp();
  const [chapter] = (await request(ctx.app).get("/v1/licences/B/chapters")).body as Chapter[];
  const reader = await ctx.learner("reader@example.com");
  questions = (await reader.get(`/v1/licences/B/chapters/${chapter?.id}/questions`))
    .body as QuizQuestion[];
});

afterAll(async () => {
  await ctx.close();
});

describe("progress", () => {
  it("requires sign-in", async () => {
    await request(ctx.app).post("/v1/sessions").send({}).expect(401);
    await request(ctx.app).get("/v1/licences/B/mistakes").expect(401);
  });

  it("scores answers, finishes an exam and lists the latest mistakes", async () => {
    const agent = await signedInAgent("progress@example.com");
    // Sample content: question 1 is true, question 2 is false.
    const [q1, q2] = questions;
    if (!q1 || !q2) throw new Error("sample content missing");

    const created = await agent
      .post("/v1/sessions")
      .send({ licence: "B", mode: "exam", questionCount: 2 })
      .expect(201);
    const sessionId = created.body.id as number;

    const right = await agent
      .put(`/v1/sessions/${sessionId}/answers/${q1.id}`)
      .send({ answer: true, position: 1 })
      .expect(200);
    expect(right.body).toEqual({ isCorrect: true });
    await agent
      .put(`/v1/sessions/${sessionId}/answers/${q2.id}`)
      .send({ answer: true, position: 2 })
      .expect(200);

    const finished = await agent.post(`/v1/sessions/${sessionId}/finish`).expect(200);
    expect(finished.body as SessionResult).toEqual({
      questionCount: 2,
      answered: 2,
      errorCount: 1,
      passed: true,
    });

    // A finished session can't be changed.
    await agent
      .put(`/v1/sessions/${sessionId}/answers/${q2.id}`)
      .send({ answer: false, position: 2 })
      .expect(409);

    const mistakes = await agent.get("/v1/licences/B/mistakes?locale=pa").expect(200);
    expect((mistakes.body as QuizQuestion[]).map((q) => q.id)).toEqual([q2.id]);
    expect((mistakes.body as QuizQuestion[])[0]?.translation).toBeTruthy();

    // Answering it correctly later removes it from the list.
    const practice = await agent
      .post("/v1/sessions")
      .send({ licence: "B", mode: "mistakes", questionCount: 1 })
      .expect(201);
    await agent
      .put(`/v1/sessions/${practice.body.id}/answers/${q2.id}`)
      .send({ answer: false, position: 1 })
      .expect(200);
    const after = await agent.get("/v1/licences/B/mistakes").expect(200);
    expect(after.body).toEqual([]);

    const progress = (await agent.get("/v1/licences/B/progress").expect(200)).body as Progress;
    expect(progress).toMatchObject({ questionsSeen: 2, questionsCorrect: 2, totalQuestions: 2 });
    expect(progress.exams).toEqual([
      expect.objectContaining({ questionCount: 2, errorCount: 1, passed: true }),
    ]);
    expect(progress.chapters[0]).toMatchObject({ total: 2, seen: 2, correct: 2 });
  });

  it("counts unanswered exam questions as mistakes", async () => {
    const agent = await signedInAgent("unanswered@example.com");
    const created = await agent
      .post("/v1/sessions")
      .send({ licence: "B", mode: "exam", questionCount: 30 })
      .expect(201);
    const finished = await agent.post(`/v1/sessions/${created.body.id}/finish`).expect(200);
    expect(finished.body).toMatchObject({ answered: 0, errorCount: 30, passed: false });
  });

  it("keeps each learner's sessions private", async () => {
    const owner = await signedInAgent("owner@example.com");
    const other = await signedInAgent("other@example.com");
    const created = await owner
      .post("/v1/sessions")
      .send({ licence: "B", mode: "chapter", questionCount: 2 })
      .expect(201);
    await other
      .put(`/v1/sessions/${created.body.id}/answers/${questions[0]?.id}`)
      .send({ answer: true, position: 1 })
      .expect(404);
    await other.post(`/v1/sessions/${created.body.id}/finish`).expect(404);
  });

  it("rejects a chapter that is not in the licence's syllabus", async () => {
    const agent = await signedInAgent("chapter@example.com");
    await agent
      .post("/v1/sessions")
      .send({ licence: "D", mode: "chapter", chapterId: questions[0]?.chapterId, questionCount: 2 })
      .expect(404);
  });
});
