import type { Chapter, LicenceCategory, Locale, QuizQuestion } from "@hhpatente/shared";
import { and, asc, eq, inArray, type SQL, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { Db } from "../db/client";
import {
  chapterLicences,
  chapters,
  chapterTranslations,
  questions,
  questionTranslations,
} from "../db/schema";

/** A question applies to a licence unless it lists narrower licences (C-only / D-only). */
export const appliesTo = (licence: SQL | LicenceCategory) =>
  sql`(${questions.licences} is null or ${licence} = any(${questions.licences}))`;

interface QuestionQuery {
  licence: LicenceCategory;
  chapterId: number;
  locale: Locale;
  /** Random sample of this size; all questions in id order when omitted. */
  sample?: number;
}

/** Questions of one chapter for a licence, with the translation for the locale. */
export async function selectQuestions(db: Db, q: QuestionQuery): Promise<QuizQuestion[]> {
  const query = db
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
        eq(questionTranslations.locale, q.locale),
      ),
    )
    .where(and(eq(questions.chapterId, q.chapterId), appliesTo(q.licence)));

  const rows =
    q.sample === undefined
      ? await query.orderBy(asc(questions.id))
      : await query.orderBy(sql`random()`).limit(q.sample);

  return rows.map(({ explanationIt, ...row }) => ({
    ...row,
    explanation: q.locale === "it" ? explanationIt : row.explanation,
  }));
}

/** Specific questions by id, with the translation for the locale (order not guaranteed). */
export async function questionsByIds(
  db: Db,
  ids: number[],
  locale: Locale,
): Promise<QuizQuestion[]> {
  if (ids.length === 0) return [];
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
    .where(inArray(questions.id, ids));
  return rows.map(({ explanationIt, ...row }) => ({
    ...row,
    explanation: locale === "it" ? explanationIt : row.explanation,
  }));
}

/** Chapters of a licence's syllabus with question counts; titles in `locale` when available. */
export async function listChapters(
  db: Db,
  licence: LicenceCategory,
  locale: Locale,
): Promise<Chapter[]> {
  const titleIt = alias(chapterTranslations, "title_it");
  const titleLocal = alias(chapterTranslations, "title_local");

  return db
    .select({
      id: chapterLicences.chapterId,
      slug: chapters.slug,
      licence: chapterLicences.licence,
      position: chapterLicences.position,
      titleIt: titleIt.title,
      title: titleLocal.title,
      questionCount: sql<number>`count(${questions.id})::int`,
    })
    .from(chapterLicences)
    .innerJoin(chapters, eq(chapters.id, chapterLicences.chapterId))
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
      chapters.slug,
      chapterLicences.licence,
      chapterLicences.position,
      titleIt.title,
      titleLocal.title,
    )
    .orderBy(asc(chapterLicences.position));
}
