import {
  type Chapter,
  type LicenceCategory,
  licenceCategorySchema,
  localeQuerySchema,
  type QuizQuestion,
} from "@hhpatente/shared";
import { and, asc, eq, type SQL, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { Router } from "express";
import { z } from "zod";
import type { Db } from "../db/client";
import {
  chapterLicences,
  chapterTranslations,
  questions,
  questionTranslations,
} from "../db/schema";
import { HttpError } from "../lib/http-error";

const licenceParamsSchema = z.object({ licence: licenceCategorySchema });
const chapterParamsSchema = licenceParamsSchema.extend({
  chapterId: z.coerce.number().int().positive(),
});

/** A question applies to a licence unless it lists narrower licences (C-only / D-only). */
const appliesTo = (licence: SQL | LicenceCategory) =>
  sql`(${questions.licences} is null or ${licence} = any(${questions.licences}))`;

export function contentRouter(db: Db) {
  const router = Router();

  /** Chapters of one licence's syllabus, in order, with titles in the requested locale. */
  router.get("/licences/:licence/chapters", async (req, res) => {
    const { licence } = licenceParamsSchema.parse(req.params);
    const { locale } = localeQuerySchema.parse(req.query);

    const titleIt = alias(chapterTranslations, "title_it");
    const titleLocal = alias(chapterTranslations, "title_local");

    const rows = await db
      .select({
        id: chapterLicences.chapterId,
        licence: chapterLicences.licence,
        position: chapterLicences.position,
        titleIt: titleIt.title,
        title: titleLocal.title,
        questionCount: sql<number>`count(${questions.id})::int`,
      })
      .from(chapterLicences)
      .innerJoin(
        titleIt,
        and(eq(titleIt.chapterId, chapterLicences.chapterId), eq(titleIt.locale, "it")),
      )
      .leftJoin(
        titleLocal,
        and(eq(titleLocal.chapterId, chapterLicences.chapterId), eq(titleLocal.locale, locale)),
      )
      .leftJoin(
        questions,
        and(
          eq(questions.chapterId, chapterLicences.chapterId),
          appliesTo(sql`${chapterLicences.licence}`),
        ),
      )
      .where(eq(chapterLicences.licence, licence))
      .groupBy(
        chapterLicences.chapterId,
        chapterLicences.licence,
        chapterLicences.position,
        titleIt.title,
        titleLocal.title,
      )
      .orderBy(asc(chapterLicences.position));

    res.json(rows satisfies Chapter[]);
  });

  /**
   * The statements of a chapter that apply to the licence, with the translation and explanation
   * in the requested locale. 404 if the chapter is not part of that licence's syllabus.
   */
  router.get("/licences/:licence/chapters/:chapterId/questions", async (req, res) => {
    const { licence, chapterId } = chapterParamsSchema.parse(req.params);
    const { locale } = localeQuerySchema.parse(req.query);

    const [inSyllabus] = await db
      .select({ chapterId: chapterLicences.chapterId })
      .from(chapterLicences)
      .where(and(eq(chapterLicences.chapterId, chapterId), eq(chapterLicences.licence, licence)));
    if (!inSyllabus) throw new HttpError(404, "Chapter not found for this licence");

    const rows = await db
      .select({
        id: questions.id,
        chapterId: questions.chapterId,
        textIt: questions.textIt,
        explanationIt: questions.explanationIt,
        imageKey: questions.imageKey,
        answer: questions.answer,
        translation: questionTranslations.text,
        explanation: questionTranslations.explanation,
      })
      .from(questions)
      .leftJoin(
        questionTranslations,
        and(
          eq(questionTranslations.questionId, questions.id),
          eq(questionTranslations.locale, locale),
        ),
      )
      .where(and(eq(questions.chapterId, chapterId), appliesTo(licence)))
      .orderBy(asc(questions.id));

    const body: QuizQuestion[] = rows.map(({ explanationIt, ...row }) => ({
      ...row,
      explanation: locale === "it" ? explanationIt : row.explanation,
    }));
    res.json(body);
  });

  return router;
}
