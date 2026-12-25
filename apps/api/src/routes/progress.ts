import {
  answerBodySchema,
  createSessionSchema,
  isExamPassed,
  isLessonQuizPassed,
  type LicenceCategory,
  licenceCategorySchema,
  localeQuerySchema,
  type Progress,
  quizScore,
  type SessionResult,
} from "@hhpatente/shared";
import { and, count, desc, eq, isNotNull, sql } from "drizzle-orm";
import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/client";
import { chapterLicences, questions, quizAnswers, quizSessions } from "../db/schema";
import type { Auth } from "../lib/auth";
import { HttpError } from "../lib/http-error";
import { recordLessonQuiz } from "../lib/lessons";
import { listChapters, questionsByIds } from "../lib/questions";
import { getSession, requireAuth } from "../middleware/require-auth";
import { requireLicence } from "../middleware/require-licence";

const sessionParams = z.object({ id: z.coerce.number().int().positive() });
const answerParams = sessionParams.extend({ questionId: z.coerce.number().int().positive() });

/** Recording a learner's quizzes and answers, and their list of mistakes. Sign-in required. */
export function progressRouter(db: Db, auth: Auth) {
  const router = Router();
  const signedIn = requireAuth(auth);

  async function ownSession(id: number, userId: string) {
    const [session] = await db
      .select()
      .from(quizSessions)
      .where(and(eq(quizSessions.id, id), eq(quizSessions.userId, userId)));
    if (!session) throw new HttpError(404, "Session not found");
    return session;
  }

  // Starting a quiz needs the licence unlocked; answering and finishing it then only need sign-in.
  router.post(
    "/sessions",
    requireLicence(db, auth, (req) => req.body?.licence),
    async (req, res) => {
      const body = createSessionSchema.parse(req.body);
      const { user } = getSession(res);
      if (body.chapterId) {
        const [placement] = await db
          .select({ chapterId: chapterLicences.chapterId })
          .from(chapterLicences)
          .where(
            and(
              eq(chapterLicences.chapterId, body.chapterId),
              eq(chapterLicences.licence, body.licence),
            ),
          );
        if (!placement) throw new HttpError(404, "Chapter not found for this licence");
      }
      const [row] = await db
        .insert(quizSessions)
        .values({ userId: user.id, ...body })
        .returning({ id: quizSessions.id });
      res.status(201).json({ id: row?.id });
    },
  );

  /** Record or change one answer; scored here against the official answer. */
  router.put("/sessions/:id/answers/:questionId", signedIn, async (req, res) => {
    const { id, questionId } = answerParams.parse(req.params);
    const { answer, position } = answerBodySchema.parse(req.body);
    const session = await ownSession(id, getSession(res).user.id);
    if (session.finishedAt) throw new HttpError(409, "Session already finished");

    const [question] = await db
      .select({ answer: questions.answer })
      .from(questions)
      .where(eq(questions.id, questionId));
    if (!question) throw new HttpError(404, "Question not found");
    if (session.mode === "lesson") {
      // Lesson quizzes have their questions fixed when they start.
      const [preset] = await db
        .select({ questionId: quizAnswers.questionId })
        .from(quizAnswers)
        .where(and(eq(quizAnswers.sessionId, id), eq(quizAnswers.questionId, questionId)));
      if (!preset) throw new HttpError(404, "Question not in this quiz");
    }

    const isCorrect = answer === question.answer;
    await db
      .insert(quizAnswers)
      .values({ sessionId: id, questionId, position, answer, isCorrect, answeredAt: new Date() })
      .onConflictDoUpdate({
        target: [quizAnswers.sessionId, quizAnswers.questionId],
        set: { answer, isCorrect, answeredAt: new Date() },
      });
    res.json({ isCorrect });
  });

  /** Close a session. Unanswered questions count as mistakes, as in the real exam. */
  router.post("/sessions/:id/finish", signedIn, async (req, res) => {
    const { id } = sessionParams.parse(req.params);
    const session = await ownSession(id, getSession(res).user.id);

    const [tally] = await db
      .select({
        answered: count(quizAnswers.answer),
        correct: sql<number>`count(*) filter (where ${quizAnswers.isCorrect})::int`,
      })
      .from(quizAnswers)
      .where(eq(quizAnswers.sessionId, id));
    const answered = Number(tally?.answered ?? 0);
    const errorCount = session.questionCount - Number(tally?.correct ?? 0);
    const passed =
      session.mode === "exam"
        ? isExamPassed(session.licence, errorCount)
        : session.mode === "lesson"
          ? isLessonQuizPassed(session.questionCount, errorCount)
          : null;

    if (!session.finishedAt) {
      await db
        .update(quizSessions)
        .set({ finishedAt: new Date(), errorCount, passed })
        .where(eq(quizSessions.id, id));
      if (session.mode === "lesson" && session.chapterId) {
        await recordLessonQuiz(
          db,
          session.userId,
          session.licence,
          session.chapterId,
          quizScore(session.questionCount, errorCount),
          Boolean(passed),
        );
      }
    }
    const result: SessionResult = {
      questionCount: session.questionCount,
      answered,
      errorCount: session.finishedAt ? (session.errorCount ?? errorCount) : errorCount,
      passed: session.finishedAt ? session.passed : passed,
    };
    res.json(result);
  });

  /** Each question's latest answer by this learner for the licence (subquery). */
  function latestAnswers(userId: string, licence: LicenceCategory) {
    return db
      .selectDistinctOn([quizAnswers.questionId], {
        questionId: quizAnswers.questionId,
        isCorrect: quizAnswers.isCorrect,
        answeredAt: quizAnswers.answeredAt,
      })
      .from(quizAnswers)
      .innerJoin(quizSessions, eq(quizSessions.id, quizAnswers.sessionId))
      .where(
        and(
          eq(quizSessions.userId, userId),
          eq(quizSessions.licence, licence),
          isNotNull(quizAnswers.answer),
        ),
      )
      .orderBy(quizAnswers.questionId, sql`${quizAnswers.answeredAt} desc`)
      .as("latest");
  }

  router.get("/licences/:licence/progress", signedIn, async (req, res) => {
    const licence = licenceCategorySchema.parse(req.params.licence);
    const { locale } = localeQuerySchema.parse(req.query);
    const { user } = getSession(res);
    const latest = latestAnswers(user.id, licence);

    const [chapterList, perChapter, exams] = await Promise.all([
      listChapters(db, licence, locale),
      db
        .select({
          chapterId: questions.chapterId,
          seen: sql<number>`count(*)::int`,
          correct: sql<number>`(count(*) filter (where ${latest.isCorrect}))::int`,
        })
        .from(latest)
        .innerJoin(questions, eq(questions.id, latest.questionId))
        .groupBy(questions.chapterId),
      db
        .select()
        .from(quizSessions)
        .where(
          and(
            eq(quizSessions.userId, user.id),
            eq(quizSessions.licence, licence),
            eq(quizSessions.mode, "exam"),
            isNotNull(quizSessions.finishedAt),
          ),
        )
        .orderBy(desc(quizSessions.finishedAt))
        .limit(10),
    ]);

    const byChapter = new Map(perChapter.map((c) => [c.chapterId, c]));
    const chapters = chapterList.map((c) => ({
      chapterId: c.id,
      position: c.position,
      slug: c.slug,
      titleIt: c.titleIt,
      title: c.title,
      total: c.questionCount,
      seen: byChapter.get(c.id)?.seen ?? 0,
      correct: byChapter.get(c.id)?.correct ?? 0,
    }));
    const progress: Progress = {
      questionsSeen: chapters.reduce((n, c) => n + c.seen, 0),
      questionsCorrect: chapters.reduce((n, c) => n + c.correct, 0),
      totalQuestions: chapters.reduce((n, c) => n + c.total, 0),
      exams: exams.map((e) => ({
        id: e.id,
        finishedAt: (e.finishedAt ?? new Date()).toISOString(),
        questionCount: e.questionCount,
        errorCount: e.errorCount ?? e.questionCount,
        passed: e.passed ?? false,
      })),
      chapters,
    };
    res.json(progress);
  });

  /** Questions whose latest answer by this learner (for this licence) was wrong. */
  router.get("/licences/:licence/mistakes", requireLicence(db, auth), async (req, res) => {
    const licence = licenceCategorySchema.parse(req.params.licence);
    const { locale } = localeQuerySchema.parse(req.query);
    const { user } = getSession(res);

    const latest = latestAnswers(user.id, licence);

    const wrong = await db
      .select({ questionId: latest.questionId })
      .from(latest)
      .where(eq(latest.isCorrect, false))
      .orderBy(sql`${latest.answeredAt} desc`);

    const byId = new Map(
      (
        await questionsByIds(
          db,
          wrong.map((w) => w.questionId),
          locale,
        )
      ).map((q) => [q.id, q]),
    );
    res.json(wrong.flatMap((w) => byId.get(w.questionId) ?? []));
  });

  return router;
}
