import {
  EXAM_CHAPTER_QUOTAS,
  EXAM_RULES,
  type Exam,
  examQuerySchema,
  type Lesson,
  type LicenceCategory,
  licenceCategorySchema,
  localeQuerySchema,
  OFFERED_LICENCES,
  type Sign,
} from "@hhpatente/shared";
import { and, asc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/client";
import {
  chapterLessons,
  chapterLicences,
  chapterVideos,
  questions,
  questionTranslations,
  videoProgress,
} from "../db/schema";
import type { Auth } from "../lib/auth";
import { allocateExam } from "../lib/exam-allocation";
import { HttpError } from "../lib/http-error";
import { appliesTo, listChapters, selectQuestions } from "../lib/questions";
import type { VideoLinks } from "../lib/video-links";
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
export function contentRouter(db: Db, auth: Auth, links: VideoLinks) {
  const router = Router();
  const unlocked = requireLicence(db, auth);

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
   * A chapter's reading material: the Italian lesson, the lesson in the requested locale, the
   * video link (in that locale, else the Italian one) and our own video parts with streaming
   * links (only handed out here, behind the licence check).
   */
  router.get("/licences/:licence/chapters/:chapterId/lesson", unlocked, async (req, res) => {
    const { licence, chapterId } = chapterParamsSchema.parse(req.params);
    const { locale } = localeQuerySchema.parse(req.query);
    const chapter = (await listChapters(db, licence, locale)).find((c) => c.id === chapterId);
    if (!chapter) throw new HttpError(404, "Chapter not found for this licence");

    const versions = await db
      .select()
      .from(chapterLessons)
      .where(eq(chapterLessons.chapterId, chapterId));
    const italian = versions.find((v) => v.locale === "it");
    const local = locale === "it" ? undefined : versions.find((v) => v.locale === locale);
    const videos = await db
      .select({
        id: chapterVideos.id,
        position: chapterVideos.position,
        title: chapterVideos.title,
        pages: chapterVideos.pages,
        locale: chapterVideos.locale,
        durationSeconds: chapterVideos.durationSeconds,
        positionSeconds: videoProgress.positionSeconds,
        completed: videoProgress.completed,
      })
      .from(chapterVideos)
      .leftJoin(
        videoProgress,
        and(
          eq(videoProgress.videoId, chapterVideos.id),
          eq(videoProgress.userId, getSession(res).user.id),
        ),
      )
      .where(eq(chapterVideos.chapterId, chapterId))
      .orderBy(asc(chapterVideos.position));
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
      videos: videos.map(({ positionSeconds, completed, ...v }) => ({
        ...v,
        url: links.url(v.id),
        progress:
          positionSeconds === null ? null : { positionSeconds, completed: completed ?? false },
      })),
    };
    res.json(lesson);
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
