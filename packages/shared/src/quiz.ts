import { z } from "zod";
import { licenceCategorySchema } from "./exam";
import { localeSchema } from "./i18n";

/** Query string for endpoints that return content in the learner's language. */
export const localeQuerySchema = z.object({
  locale: localeSchema.default("en"),
});

export const chapterSchema = z.object({
  id: z.number().int(),
  licence: licenceCategorySchema,
  /** Chapter number within this licence's syllabus. */
  position: z.number().int().positive(),
  /** Official Italian title. */
  titleIt: z.string(),
  /** Title in the requested locale; null when not translated yet. */
  title: z.string().nullable(),
  questionCount: z.number().int().nonnegative(),
});

export type Chapter = z.infer<typeof chapterSchema>;

/** A single true/false (vero/falso) exam statement. */
export const quizQuestionSchema = z.object({
  id: z.number().int(),
  chapterId: z.number().int(),
  /** Official Italian text, exactly as it appears in the exam. */
  textIt: z.string(),
  /** Translation in the requested locale (null for Italian or when not translated yet). */
  translation: z.string().nullable(),
  /** Explanation in the requested locale, if available. */
  explanation: z.string().nullable(),
  /** Storage key of the question image; clients turn it into a URL via the media host. */
  imageKey: z.string().nullable(),
  answer: z.boolean(),
});

export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
