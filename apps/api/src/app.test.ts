import {
  type Chapter,
  EXAM_RULES,
  examSchema,
  healthResponseSchema,
  meSchema,
  type QuizQuestion,
} from "@hhpatente/shared";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chapterLicences, chapters, chapterTranslations, questions } from "./db/schema";
import { createTestApp } from "./test/test-app";

let ctx: Awaited<ReturnType<typeof createTestApp>>;
/** A learner with every licence unlocked. */
let paid: Awaited<ReturnType<typeof ctx.learner>>;

beforeAll(async () => {
  ctx = await createTestApp();
  paid = await ctx.learner("content@example.com");
});

afterAll(async () => {
  await ctx.close();
});

describe("basics", () => {
  it("GET /health returns a valid health response", async () => {
    const res = await request(ctx.app).get("/health").expect(200);
    expect(healthResponseSchema.parse(res.body).status).toBe("ok");
  });

  it("unknown routes return 404 JSON", async () => {
    const res = await request(ctx.app).get("/nope").expect(404);
    expect(res.body).toEqual({ error: "Not found" });
  });
});

describe("exam rules", () => {
  it("GET /v1/exam/rules returns the rules for every licence", async () => {
    const res = await request(ctx.app).get("/v1/exam/rules").expect(200);
    expect(res.body).toEqual(EXAM_RULES);
  });

  it("GET /v1/exam/rules/:category returns one licence's rules", async () => {
    const res = await request(ctx.app).get("/v1/exam/rules/CQC_MERCI").expect(200);
    expect(res.body).toEqual(EXAM_RULES.CQC_MERCI);
  });

  it("rejects an unknown category with 400", async () => {
    await request(ctx.app).get("/v1/exam/rules/Z").expect(400);
  });
});

describe("content", () => {
  it("lists a licence's chapters with titles in the requested locale", async () => {
    const res = await request(ctx.app).get("/v1/licences/B/chapters?locale=ur").expect(200);
    const chapters = res.body as Chapter[];
    expect(chapters).toHaveLength(1);
    expect(chapters[0]).toMatchObject({
      licence: "B",
      position: 1,
      titleIt: "Definizioni generali e doveri nell'uso della strada",
      title: "عمومی تعریفیں اور سڑک کے استعمال کے فرائض",
      questionCount: 2,
    });
  });

  it("serves Pashto translations", async () => {
    const [chapter] = (await request(ctx.app).get("/v1/licences/B/chapters?locale=ps"))
      .body as Chapter[];
    expect(chapter?.title).toBe("عمومي تعریفونه او د سړک د کارولو دندې");
    const res = await paid.get(`/v1/licences/B/chapters/${chapter?.id}/questions?locale=ps`);
    expect((res.body as QuizQuestion[])[1]?.translation).toBe(
      "بانکینا (banchina) د کیرېج وې برخه ده.",
    );
  });

  it("returns no chapters for a licence without content", async () => {
    const res = await request(ctx.app).get("/v1/licences/AM/chapters").expect(200);
    expect(res.body).toEqual([]);
  });

  it("rejects unknown licences and locales with 400", async () => {
    await request(ctx.app).get("/v1/licences/Z/chapters").expect(400);
    await request(ctx.app).get("/v1/licences/B/chapters?locale=fr").expect(400);
  });

  it("returns a chapter's questions with the translation in the requested locale", async () => {
    const [chapter] = (await request(ctx.app).get("/v1/licences/B/chapters")).body as Chapter[];
    const res = await paid
      .get(`/v1/licences/B/chapters/${chapter?.id}/questions?locale=pa`)
      .expect(200);
    const questions = res.body as QuizQuestion[];
    expect(questions).toHaveLength(2);
    expect(questions[0]).toMatchObject({
      textIt: "La carreggiata è la parte della strada destinata allo scorrimento dei veicoli.",
      translation: "Carreggiata sadak da oh hissa aa jo gaddiyan de chalan layi baneya aa.",
      answer: true,
    });
    expect(questions[1]?.answer).toBe(false);
  });

  it("returns 404 for a chapter outside the licence's syllabus", async () => {
    const [chapter] = (await request(ctx.app).get("/v1/licences/B/chapters")).body as Chapter[];
    await paid.get(`/v1/licences/D/chapters/${chapter?.id}/questions`).expect(404);
  });

  it("uses the Italian explanation and no translation for locale=it", async () => {
    const [chapter] = (await request(ctx.app).get("/v1/licences/B/chapters")).body as Chapter[];
    const res = await paid.get(`/v1/licences/B/chapters/${chapter?.id}/questions?locale=it`);
    const [first] = res.body as QuizQuestion[];
    expect(first?.translation).toBeNull();
    expect(first?.explanation).toBe("Il Codice della Strada definisce così la carreggiata.");
  });
});

describe("mock exam", () => {
  it("draws a B exam from the chapters, with the official rules", async () => {
    const res = await paid.get("/v1/licences/B/exam?locale=ur").expect(200);
    const exam = examSchema.parse(res.body);
    expect(exam).toMatchObject({ licence: "B", ...EXAM_RULES.B });
    // The test database has one B chapter with 2 questions, so the draw is capped at 2.
    expect(exam.questions).toHaveLength(2);
    expect(exam.questions[0]?.translation).toBeTruthy();
  });

  it("returns 404 when a licence has no content", async () => {
    await paid.get("/v1/licences/AM/exam").expect(404);
  });
});

describe("C/D chapters with licence-specific questions", () => {
  let chapterId: number;

  beforeAll(async () => {
    const [chapter] = await ctx.db
      .insert(chapters)
      .values({ slug: "test-superiori" })
      .returning({ id: chapters.id });
    chapterId = chapter?.id ?? 0;
    await ctx.db
      .insert(chapterTranslations)
      .values({ chapterId, locale: "it", title: "Trasporto" });
    await ctx.db.insert(chapterLicences).values([
      { chapterId, licence: "C", position: 1 },
      { chapterId, licence: "D", position: 1 },
    ]);
    await ctx.db.insert(questions).values([
      { chapterId, textIt: "Solo merci", answer: true, licences: ["C"] },
      { chapterId, textIt: "Solo autobus", answer: true, licences: ["D"] },
      { chapterId, textIt: "Comune", answer: false, licences: null },
    ]);
  });

  it.each([
    ["C", ["Solo merci", "Comune"]],
    ["D", ["Solo autobus", "Comune"]],
  ])("licence %s sees only its own and shared questions", async (licence, expected) => {
    const list = await request(ctx.app).get(`/v1/licences/${licence}/chapters`).expect(200);
    expect((list.body as Chapter[])[0]?.questionCount).toBe(2);
    const res = await paid
      .get(`/v1/licences/${licence}/chapters/${chapterId}/questions`)
      .expect(200);
    expect((res.body as QuizQuestion[]).map((q) => q.textIt)).toEqual(expected);
  });
});

describe("auth", () => {
  const credentials = { email: "learner@example.com", password: "correct-horse-1" };

  it("GET /v1/me requires a session", async () => {
    await request(ctx.app).get("/v1/me").expect(401);
  });

  it("signs up with email and password, then returns the profile from /v1/me", async () => {
    const agent = request.agent(ctx.app);
    await agent
      .post("/api/auth/sign-up/email")
      .send({ ...credentials, name: "Learner", preferredLocale: "ur" })
      .expect(200);

    const res = await agent.get("/v1/me").expect(200);
    expect(meSchema.parse(res.body)).toMatchObject({
      email: credentials.email,
      name: "Learner",
      role: "student",
      preferredLocale: "ur",
    });
  });

  it("signs in an existing user", async () => {
    const agent = request.agent(ctx.app);
    await agent.post("/api/auth/sign-in/email").send(credentials).expect(200);
    await agent.get("/v1/me").expect(200);
  });

  it("does not let a learner make themselves admin at sign-up", async () => {
    const agent = request.agent(ctx.app);
    // `role` is declared with input: false, so Better Auth ignores it rather than rejecting.
    await agent
      .post("/api/auth/sign-up/email")
      .send({ email: "sneaky@example.com", password: "correct-horse-2", name: "S", role: "admin" })
      .expect(200);
    const me = await agent.get("/v1/me").expect(200);
    expect(me.body.role).toBe("student");
  });
});
