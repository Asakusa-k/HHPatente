import {
  type AdminLesson,
  type AdminStats,
  type AdminUser,
  chapterTitleUpdateSchema,
  grantAccessSchema,
  lessonUpdateSchema,
  localeSchema,
  questionTranslationUpdateSchema,
  revokeAccessSchema,
  TRANSLATION_LOCALES,
  userRoleSchema,
} from "@hhpatente/shared";
import { and, count, desc, eq, gt, isNull, type SQL, sql } from "drizzle-orm";
import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/client";
import {
  chapterLessons,
  chapterLicences,
  chapters,
  chapterTranslations,
  licenceAccess,
  questions,
  questionTranslations,
  quizAnswers,
  quizSessions,
  users,
} from "../db/schema";
import { activeAccess, grantAccess, revokeLicence } from "../lib/access";
import type { Auth } from "../lib/auth";
import { HttpError } from "../lib/http-error";
import { appliesTo } from "../lib/questions";
import { getSession, requireAdmin } from "../middleware/require-auth";

const idParams = z.object({ id: z.coerce.number().int().positive() });
const localeParams = idParams.extend({ locale: localeSchema });

function iso(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  return value instanceof Date ? value.toISOString() : new Date(String(value)).toISOString();
}

/** Content management and learner overview for the H&H team. Admin role required. */
export function adminRouter(db: Db, auth: Auth) {
  const router = Router();
  router.use("/admin", requireAdmin(auth));

  router.get("/admin/stats", async (_req, res) => {
    const translated = (locale: string): SQL<number> =>
      sql<number>`(count(${questions.id}) filter (where exists (
        select 1 from ${questionTranslations}
        where ${questionTranslations.questionId} = ${questions.id}
          and ${questionTranslations.locale} = ${locale}
      )))::int`;

    const [[userCount], [sessionStats], licenceRows] = await Promise.all([
      db.select({ n: count() }).from(users),
      db
        .select({
          sessions: count(),
          examsTaken: sql<number>`(count(*) filter (where ${quizSessions.mode} = 'exam' and ${quizSessions.finishedAt} is not null))::int`,
          examsPassed: sql<number>`(count(*) filter (where ${quizSessions.mode} = 'exam' and ${quizSessions.passed}))::int`,
        })
        .from(quizSessions),
      db
        .select({
          licence: chapterLicences.licence,
          chapters: sql<number>`count(distinct ${chapterLicences.chapterId})::int`,
          questions: sql<number>`count(${questions.id})::int`,
          ...Object.fromEntries(TRANSLATION_LOCALES.map((l) => [l, translated(l)])),
        })
        .from(chapterLicences)
        .innerJoin(
          questions,
          and(
            eq(questions.chapterId, chapterLicences.chapterId),
            appliesTo(sql`${chapterLicences.licence}`),
          ),
        )
        .groupBy(chapterLicences.licence)
        .orderBy(chapterLicences.licence),
    ]);

    const stats: AdminStats = {
      users: Number(userCount?.n ?? 0),
      sessions: Number(sessionStats?.sessions ?? 0),
      examsTaken: Number(sessionStats?.examsTaken ?? 0),
      examsPassed: Number(sessionStats?.examsPassed ?? 0),
      licences: licenceRows.map((row) => {
        const r = row as typeof row & Record<(typeof TRANSLATION_LOCALES)[number], number>;
        return {
          licence: r.licence,
          chapters: r.chapters,
          questions: r.questions,
          translated: Object.fromEntries(
            TRANSLATION_LOCALES.map((l) => [l, Number(r[l])]),
          ) as AdminStats["licences"][number]["translated"],
        };
      }),
    };
    res.json(stats);
  });

  /** Save a question's translation (or, for "it", its Italian explanation). */
  router.put("/admin/questions/:id/translations/:locale", async (req, res) => {
    const { id, locale } = localeParams.parse(req.params);
    const body = questionTranslationUpdateSchema.parse(req.body);

    const [question] = await db
      .select({ id: questions.id })
      .from(questions)
      .where(eq(questions.id, id));
    if (!question) throw new HttpError(404, "Question not found");

    if (locale === "it") {
      if (body.text !== undefined) {
        throw new HttpError(
          400,
          "The Italian statement is the Ministry's text and can't be edited",
        );
      }
      await db
        .update(questions)
        .set({ explanationIt: body.explanation ?? null })
        .where(eq(questions.id, id));
      res.json({ ok: true });
      return;
    }

    if (!body.text) throw new HttpError(400, "A translation needs its text");
    await db
      .insert(questionTranslations)
      .values({ questionId: id, locale, text: body.text, explanation: body.explanation ?? null })
      .onConflictDoUpdate({
        target: [questionTranslations.questionId, questionTranslations.locale],
        set: { text: body.text, explanation: body.explanation ?? null, updatedAt: new Date() },
      });
    res.json({ ok: true });
  });

  /** Remove a translation, e.g. a wrong one, so the app shows "translation coming soon" again. */
  router.delete("/admin/questions/:id/translations/:locale", async (req, res) => {
    const { id, locale } = localeParams.parse(req.params);
    await db
      .delete(questionTranslations)
      .where(and(eq(questionTranslations.questionId, id), eq(questionTranslations.locale, locale)));
    res.status(204).end();
  });

  /** Save a chapter title in a translation language (Italian titles stay as published). */
  router.put("/admin/chapters/:id/translations/:locale", async (req, res) => {
    const { id, locale } = localeParams.parse(req.params);
    const { title } = chapterTitleUpdateSchema.parse(req.body);
    if (locale === "it") throw new HttpError(400, "Italian chapter titles are official");

    const [chapter] = await db
      .select({ id: chapters.id })
      .from(chapters)
      .where(eq(chapters.id, id));
    if (!chapter) throw new HttpError(404, "Chapter not found");

    await db
      .insert(chapterTranslations)
      .values({ chapterId: id, locale, title })
      .onConflictDoUpdate({
        target: [chapterTranslations.chapterId, chapterTranslations.locale],
        set: { title },
      });
    res.json({ ok: true });
  });

  /** Every language version of a chapter's lesson. */
  router.get("/admin/chapters/:id/lessons", async (req, res) => {
    const { id } = idParams.parse(req.params);
    const rows = await db.select().from(chapterLessons).where(eq(chapterLessons.chapterId, id));
    const body: AdminLesson[] = rows.map((r) => ({
      locale: r.locale,
      body: r.body,
      videoUrl: r.videoUrl,
      videoKey: r.videoKey,
      updatedAt: iso(r.updatedAt) ?? "",
    }));
    res.json(body);
  });

  /** Save one language version of a lesson (text and/or videos). All empty deletes it. */
  router.put("/admin/chapters/:id/lessons/:locale", async (req, res) => {
    const { id, locale } = localeParams.parse(req.params);
    const update = lessonUpdateSchema.parse(req.body);
    const body = update.body || null;

    const [chapter] = await db
      .select({ id: chapters.id })
      .from(chapters)
      .where(eq(chapters.id, id));
    if (!chapter) throw new HttpError(404, "Chapter not found");

    // Left out = keep the current server video.
    let videoKey = update.videoKey;
    if (videoKey === undefined) {
      const [current] = await db
        .select({ videoKey: chapterLessons.videoKey })
        .from(chapterLessons)
        .where(and(eq(chapterLessons.chapterId, id), eq(chapterLessons.locale, locale)));
      videoKey = current?.videoKey ?? null;
    }

    if (!body && !update.videoUrl && !videoKey) {
      await db
        .delete(chapterLessons)
        .where(and(eq(chapterLessons.chapterId, id), eq(chapterLessons.locale, locale)));
    } else {
      await db
        .insert(chapterLessons)
        .values({ chapterId: id, locale, body, videoUrl: update.videoUrl, videoKey })
        .onConflictDoUpdate({
          target: [chapterLessons.chapterId, chapterLessons.locale],
          set: { body, videoUrl: update.videoUrl, videoKey },
        });
    }
    res.json({ ok: true });
  });

  router.get("/admin/users", async (_req, res) => {
    const answerStats = db
      .select({
        userId: quizSessions.userId,
        answers: sql<number>`count(${quizAnswers.answer})::int`.as("answers"),
        correct: sql<number>`(count(*) filter (where ${quizAnswers.isCorrect}))::int`.as("correct"),
        last: sql<Date | null>`max(${quizAnswers.answeredAt})`.as("last"),
      })
      .from(quizAnswers)
      .innerJoin(quizSessions, eq(quizSessions.id, quizAnswers.sessionId))
      .groupBy(quizSessions.userId)
      .as("answer_stats");
    const examStats = db
      .select({
        userId: quizSessions.userId,
        taken:
          sql<number>`(count(*) filter (where ${quizSessions.mode} = 'exam' and ${quizSessions.finishedAt} is not null))::int`.as(
            "taken",
          ),
        passed:
          sql<number>`(count(*) filter (where ${quizSessions.mode} = 'exam' and ${quizSessions.passed}))::int`.as(
            "passed",
          ),
      })
      .from(quizSessions)
      .groupBy(quizSessions.userId)
      .as("exam_stats");

    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        preferredLocale: users.preferredLocale,
        createdAt: users.createdAt,
        answers: answerStats.answers,
        correct: answerStats.correct,
        last: answerStats.last,
        taken: examStats.taken,
        passed: examStats.passed,
      })
      .from(users)
      .leftJoin(answerStats, eq(answerStats.userId, users.id))
      .leftJoin(examStats, eq(examStats.userId, users.id))
      .orderBy(desc(users.createdAt))
      .limit(500);

    const access = await db
      .select({ userId: licenceAccess.userId })
      .from(licenceAccess)
      .where(and(isNull(licenceAccess.revokedAt), gt(licenceAccess.expiresAt, new Date())))
      .groupBy(licenceAccess.userId);
    const accessByUser = new Map(
      await Promise.all(
        access.map(async (a) => [a.userId, await activeAccess(db, a.userId)] as const),
      ),
    );

    const body: AdminUser[] = rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      role: r.role,
      preferredLocale: r.preferredLocale,
      createdAt: iso(r.createdAt) ?? "",
      answers: Number(r.answers ?? 0),
      correctAnswers: Number(r.correct ?? 0),
      examsTaken: Number(r.taken ?? 0),
      examsPassed: Number(r.passed ?? 0),
      lastActivity: iso(r.last),
      access: accessByUser.get(r.id) ?? [],
    }));
    res.json(body);
  });

  /** Promote or demote a user. Admins can't remove their own admin role. */
  router.put("/admin/users/:userId/role", async (req, res) => {
    const userId = z.string().min(1).parse(req.params.userId);
    const { role } = z.object({ role: userRoleSchema }).parse(req.body);
    if (userId === getSession(res).user.id && role !== "admin") {
      throw new HttpError(400, "You can't remove your own admin role");
    }
    const updated = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, userId))
      .returning({ id: users.id });
    if (updated.length === 0) throw new HttpError(404, "User not found");
    res.json({ ok: true });
  });

  /** Give a learner free days on a licence (support, testing). Adds to running access. */
  router.post("/admin/users/:userId/access", async (req, res) => {
    const userId = z.string().min(1).parse(req.params.userId);
    const { licence, days } = grantAccessSchema.parse(req.body);
    const [user] = await db.select({ id: users.id }).from(users).where(eq(users.id, userId));
    if (!user) throw new HttpError(404, "User not found");
    await grantAccess(db, { userId, licence, days, source: "admin" });
    res.json(await activeAccess(db, userId));
  });

  /** End a learner's current and future access to a licence. */
  router.post("/admin/users/:userId/access/revoke", async (req, res) => {
    const userId = z.string().min(1).parse(req.params.userId);
    const { licence } = revokeAccessSchema.parse(req.body);
    await revokeLicence(db, userId, licence);
    res.json(await activeAccess(db, userId));
  });

  return router;
}
