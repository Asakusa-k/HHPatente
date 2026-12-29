import { and, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "../db/client";
import { questions, questionTranslations } from "../db/schema";

const sentence = z.string().trim().min(1);
/** The translation alone, or [translation, explanation]. */
const version = z.union([
  sentence.transform((text): [string, string | null] => [text, null]),
  z.tuple([sentence, sentence]),
]);

/**
 * One content file: per ministerial code, the translation in each language and, once written, the
 * explanations (Italian in "it"). Every language is required, so no question ends up translated in
 * only some of them, except Pashto, which is added after a Pashto speaker has checked it.
 */
export const translationFileSchema = z.record(
  z.string(),
  z.strictObject({
    it: sentence.optional(),
    en: version,
    pa: version,
    ur: version,
    hi: version,
    ps: version.optional(),
  }),
);

export type TranslationFile = z.infer<typeof translationFileSchema>;

/**
 * Adds translations and explanations to the official questions. What is already in the database
 * is kept (it may have been corrected in the dashboard) unless `force` is set; an explanation is
 * still added to a translation that has none.
 */
export async function importTranslations(db: Db, file: TranslationFile, force = false) {
  const result = { written: 0, kept: 0, unknown: [] as string[] };
  for (const [code, entry] of Object.entries(file)) {
    const [question] = await db
      .select({ id: questions.id })
      .from(questions)
      .where(eq(questions.ministerialCode, code));
    if (!question) {
      result.unknown.push(code);
      continue;
    }
    const { it, ...versions } = entry;
    if (it) {
      await db
        .update(questions)
        .set({ explanationIt: it })
        .where(
          and(eq(questions.id, question.id), force ? undefined : isNull(questions.explanationIt)),
        );
    }
    for (const [locale, [text, explanation]] of Object.entries(versions)) {
      const insert = db.insert(questionTranslations).values({
        questionId: question.id,
        locale: locale as keyof typeof versions,
        text,
        explanation,
      });
      const target = [questionTranslations.questionId, questionTranslations.locale];
      const updatedAt = new Date();
      const rows = await (force
        ? insert.onConflictDoUpdate({
            target,
            // A file without explanations never removes one.
            set: explanation ? { text, explanation, updatedAt } : { text, updatedAt },
          })
        : insert.onConflictDoUpdate({
            target,
            set: { explanation, updatedAt },
            setWhere: sql`${questionTranslations.explanation} is null and ${explanation}::text is not null`,
          })
      ).returning({ id: questionTranslations.questionId });
      if (rows.length) result.written++;
      else result.kept++;
    }
  }
  return result;
}
