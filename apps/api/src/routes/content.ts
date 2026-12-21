import {
  EXAM_CHAPTER_QUOTAS,
  EXAM_RULES,
  type Exam,
  examQuerySchema,
  LESSON_QUIZ,
  type Lesson,
  type LessonQuiz,
  type LessonVideo,
  type LicenceCategory,
  type Locale,
  licenceCategorySchema,
  localeQuerySchema,
  OFFERED_LICENCES,
  type Sign,
} from "@hhpatente/shared";
import { and, asc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { type Response, Router } from "express";
import { z } from "zod";
import type { Db } from "../db/client";
import {
  chapterLessons,
  chapterLicences,
  questions,
  questionTranslations,
  quizAnswers,
  quizSessions,
} from "../db/schema";
import { env } from "../env";
import type { Auth } from "../lib/auth";
import { allocateExam } from "../lib/exam-allocation";
import { HttpError } from "../lib/http-error";
import { lessonOverview, markWatched, videoPath } from "../lib/lessons";
import { appliesTo, listChapters, selectQuestions } from "../lib/questions";
import { getSession } from "../middleware/require-auth";
import { requireLicence } from "../middleware/require-licence";

const licenceParamsSchema = z.object({ licence: licenceCategorySchema });
const chapterParamsSchema = licenceParamsSchema.extend({
  chapterId: z.coerce.number().int().positive(),
});

/**
 * Syllabus and study content. The chapter list and the stats are public (the website shows
 * them); everything else needs the licence unlocked (`requireLicence`).
 */
export function contentRouter(db: Db, auth: Auth) {
  const router = Router();
  const unlocked = requireLicence(db, auth);
  const videoSecret = env.VIDEO_SIGNING_SECRET ?? env.BETTER_AUTH_SECRET;

  /** The signed-in learner's lesson of one chapter (404 outside the licence's syllabus). */
  async function lessonFor(
    res: Response,
    licence: LicenceCategory,
    chapterId: number,
    locale: Locale,
  ) {
    const { user } = getSession(res);
    const overview = await lessonOverview(db, licence, locale, user);
    const lesson = overview.find((l) => l.chapter.id === chapterId);
    if (!lesson) throw new HttpError(404, "Chapter not found for this licence");
    return { user, lesson, overview };
  }

  /** Chapters of one licence's syllabus, in order, with titles in the requested locale. */
  router.get("/licences/:licence/chapters", async (req, res) => {
    const { licence } = licenceParamsSchema.parse(req.params);
    const { locale } = localeQuerySchema.parse(req.query);
    res.json(await listChapters(db, licence, locale));
  });

  /**
   * The statements of a chapter that apply to the licence, with the translation and explanation
   * in the requested locale. 404 if the chapter is not part of that licence's syllabus.
   */
  router.get("/licences/:licence/chapters/:chapterId/questions", unlocked, async (req, res) => {
    const { licence, chapterId } = chapterParamsSchema.parse(req.params);
    const { locale } = localeQuerySchema.parse(req.query);
    await placementOrNotFound(db, licence, chapterId);
    res.json(await selectQuestions(db, { licence, chapterId, locale }));
  });

  /**
   * A chapter's reading material: the Italian lesson, the lesson in the requested locale and
   * the video (in that locale, else the Italian one).
   */
  router.get("/licences/:licence/chapters/:chapterId/lesson", unlocked, async (req, res) => {
    const { licence, chapterId } = chapterParamsSchema.parse(req.params);
    const { locale } = localeQuerySchema.parse(req.query);
    const { lesson: overview } = await lessonFor(res, licence, chapterId, locale);
    const { chapter } = overview;

    const versions = await db
      .select()
      .from(chapterLessons)
      .where(eq(chapterLessons.chapterId, chapterId));
    const italian = versions.find((v) => v.locale === "it");
    const local = locale === "it" ? undefined : versions.find((v) => v.locale === locale);
    const lesson: Lesson = {
      chapterId,
      licence,
      position: chapter.position,
      slug: chapter.slug,
      titleIt: chapter.titleIt,
      title: chapter.title,
      bodyIt: italian?.body ?? null,
      body: local?.body ?? null,
      videoUrl: local?.videoUrl ?? italian?.videoUrl ?? null,
      hasStream: overview.status.hasStream,
      status: overview.status,
      quizSize: overview.quizSize,
    };
    res.json(lesson);
  });

  /** The learner's status for every lesson of the licence, in syllabus order. */
  router.get("/licences/:licence/lessons", unlocked, async (req, res) => {
    const { licence } = licenceParamsSchema.parse(req.params);
    const { locale } = localeQuerySchema.parse(req.query);
    const overview = await lessonOverview(db, licence, locale, getSession(res).user);
    res.json(overview.map((l) => l.status));
  });

  /**
   * A short-lived link to the lesson's video on our server (HLS playlist). 403 `lesson_locked`
   * until the previous lesson's quiz is passed; 404 when the lesson has no server video.
   */
  router.get("/licences/:licence/chapters/:chapterId/video", unlocked, async (req, res) => {
    const { licence, chapterId } = chapterParamsSchema.parse(req.params);
    const { locale } = localeQuerySchema.parse(req.query);
    const { lesson } = await lessonFor(res, licence, chapterId, locale);
    if (lesson.status.locked) {
      res.status(403).json({ error: "lesson_locked" });
      return;
    }
    if (!lesson.videoKey) throw new HttpError(404, "This lesson has no video yet");
    const expiresAt = new Date(Date.now() + env.VIDEO_LINK_HOURS * 60 * 60 * 1000);
    const video: LessonVideo = {
      url: `${env.BETTER_AUTH_URL.replace(/\/$/, "")}${videoPath(videoSecret, lesson.videoKey, expiresAt)}`,
      expiresAt: expiresAt.toISOString(),
    };
    res.set("Cache-Control", "private, no-store").json(video);
  });

  /** The learner watched the lesson video to the end: the lesson quiz opens. */
  router.post("/licences/:licence/chapters/:chapterId/watched", unlocked, async (req, res) => {
    const { licence, chapterId } = chapterParamsSchema.parse(req.params);
    const { lesson, user } = await lessonFor(res, licence, chapterId, "it");
    if (lesson.status.locked) {
      res.status(403).json({ error: "lesson_locked" });
      return;
    }
    await markWatched(db, user.id, licence, chapterId);
    res.status(204).end();
  });

  /**
   * Start an attempt at the lesson quiz: LESSON_QUIZ.questionCount random questions of the
   * chapter, recorded as a "lesson" quiz session. Answer and finish it with the sessions API;
   * passing it opens the next lesson. 403 `lesson_locked`; 409 `watch_first` while the server
   * video hasn't been watched to the end.
   */
  router.post("/licences/:licence/chapters/:chapterId/lesson-quiz", unlocked, async (req, res) => {
    const { licence, chapterId } = chapterParamsSchema.parse(req.params);
    const { locale } = localeQuerySchema.parse(req.query);
    const { lesson, user } = await lessonFor(res, licence, chapterId, locale);
    if (lesson.status.locked) {
      res.status(403).json({ error: "lesson_locked" });
      return;
    }
    if (lesson.status.hasStream && !lesson.status.watched && user.role !== "admin") {
      res.status(409).json({ error: "watch_first" });
      return;
    }
    const picked = await selectQuestions(db, {
      licence,
      chapterId,
      locale,
      sample: LESSON_QUIZ.questionCount,
    });
    if (picked.length === 0) throw new HttpError(404, "No questions available for this lesson");

    const sessionId = await db.transaction(async (tx) => {
      const [session] = await tx
        .insert(quizSessions)
        .values({
          userId: user.id,
          licence,
          mode: "lesson",
          chapterId,
          questionCount: picked.length,
        })
        .returning({ id: quizSessions.id });
      if (!session) throw new Error("Quiz session not created");
      // The questions are fixed up front, so only these can be answered in this session.
      await tx
        .insert(quizAnswers)
        .values(
          picked.map((q, i) => ({ sessionId: session.id, questionId: q.id, position: i + 1 })),
        );
      return session.id;
    });

    const quiz: LessonQuiz = {
      sessionId,
      passPercent: LESSON_QUIZ.passPercent,
      questions: picked,
    };
    res.status(201).json(quiz);
  });

  /**
   * A mock exam: the licence's number of questions, drawn from its chapters in syllabus order
   * (official per-chapter quotas where the Ministry publishes them, proportional otherwise).
   */
  router.get("/licences/:licence/exam", unlocked, async (req, res) => {
    const { licence } = licenceParamsSchema.parse(req.params);
    const { locale, count } = examQuerySchema.parse(req.query);
    const rules = EXAM_RULES[licence];
    const total = Math.min(count ?? rules.questionCount, rules.questionCount);

    const chapters = await listChapters(db, licence, "it");
    const allocation = allocateExam(
      total,
      chapters.map((c) => ({ chapterId: c.id, position: c.position, available: c.questionCount })),
      // Official quotas describe the full exam; a shorter quiz is drawn proportionally.
      total === rules.questionCount ? EXAM_CHAPTER_QUOTAS[licence] : undefined,
    );
    if (allocation.size === 0) throw new HttpError(404, "No questions available for this licence");

    const perChapter = await Promise.all(
      chapters.map((c) => {
        const sample = allocation.get(c.id) ?? 0;
        return sample > 0
          ? selectQuestions(db, { licence, chapterId: c.id, locale, sample })
          : Promise.resolve([]);
      }),
    );
    const exam: Exam = { licence, ...rules, questions: perChapter.flat() };
    res.json(exam);
  });

  /**
   * Road-sign images of a licence with the true statements that explain each one, in syllabus
   * order: the "Segnali" gallery. Up to four statements per sign.
   */
  router.get("/licences/:licence/signs", unlocked, async (req, res) => {
    const { licence } = licenceParamsSchema.parse(req.params);
    const { locale } = localeQuerySchema.parse(req.query);

    const rows = await db
      .select({
        id: questions.id,
        imageKey: questions.imageKey,
        chapterId: questions.chapterId,
        chapterPosition: chapterLicences.position,
        textIt: questions.textIt,
        translation: questionTranslations.text,
      })
      .from(questions)
      .innerJoin(
        chapterLicences,
        and(
          eq(chapterLicences.chapterId, questions.chapterId),
          eq(chapterLicences.licence, licence),
        ),
      )
      .leftJoin(
        questionTranslations,
        and(
          eq(questionTranslations.questionId, questions.id),
          eq(questionTranslations.locale, locale),
        ),
      )
      .where(and(isNotNull(questions.imageKey), eq(questions.answer, true), appliesTo(licence)))
      .orderBy(asc(chapterLicences.position), asc(questions.id));

    const signs = new Map<string, Sign>();
    for (const row of rows) {
      if (!row.imageKey) continue;
      const sign = signs.get(row.imageKey) ?? {
        imageKey: row.imageKey,
        chapterId: row.chapterId,
        chapterPosition: row.chapterPosition,
        statements: [],
      };
      if (sign.statements.length < 4) {
        sign.statements.push({ id: row.id, textIt: row.textIt, translation: row.translation });
      }
      signs.set(row.imageKey, sign);
    }
    res.json([...signs.values()]);
  });

  /** Public numbers for the website: official questions currently in a syllabus. */
  router.get("/stats", async (_req, res) => {
    const [row] = await db
      .select({ questions: sql<number>`count(distinct ${questions.id})::int` })
      .from(questions)
      .innerJoin(chapterLicences, eq(chapterLicences.chapterId, questions.chapterId))
      // Only licences we offer, and only statements that apply to that licence.
      .where(
        and(
          inArray(chapterLicences.licence, [...OFFERED_LICENCES]),
          appliesTo(sql`${chapterLicences.licence}`),
        ),
      );
    res.json({ questions: row?.questions ?? 0 });
  });

  return router;
}

async function placementOrNotFound(db: Db, licence: LicenceCategory, chapterId: number) {
  const [inSyllabus] = await db
    .select({ chapterId: chapterLicences.chapterId })
    .from(chapterLicences)
    .where(and(eq(chapterLicences.chapterId, chapterId), eq(chapterLicences.licence, licence)));
  if (!inSyllabus) throw new HttpError(404, "Chapter not found for this licence");
}
