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
  /** Stable key, e.g. "official-b-02" (see CHAPTER_INFO). */
  slug: z.string(),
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

/** Response of GET /v1/licences/:licence/exam: a mock exam drawn like the real one. */
export const examSchema = z.object({
  licence: licenceCategorySchema,
  questionCount: z.number().int().positive(),
  durationMinutes: z.number().int().positive(),
  maxErrors: z.number().int().nonnegative(),
  questions: z.array(quizQuestionSchema),
});

export type Exam = z.infer<typeof examSchema>;

/**
 * exam = timed simulation; chapter = one chapter; practice = mixed; mistakes = review errors;
 * lesson = the quiz after a theory lesson (started with POST .../lesson-quiz, not /v1/sessions).
 * Append only: the order is mirrored by a Postgres enum.
 */
export const QUIZ_MODES = ["exam", "chapter", "practice", "mistakes", "lesson"] as const;

export const quizModeSchema = z.enum(QUIZ_MODES);

export type QuizMode = z.infer<typeof quizModeSchema>;

/** POST /v1/sessions: start recording a quiz for the signed-in learner. */
export const createSessionSchema = z.object({
  licence: licenceCategorySchema,
  // Lesson quizzes are started by POST /v1/licences/:licence/chapters/:id/lesson-quiz.
  mode: quizModeSchema.exclude(["lesson"]),
  chapterId: z.number().int().positive().optional(),
  questionCount: z.number().int().positive(),
});

export type CreateSession = z.infer<typeof createSessionSchema>;

/** PUT /v1/sessions/:id/answers/:questionId: record (or change) one answer. */
export const answerBodySchema = z.object({
  answer: z.boolean(),
  /** Order in which the question was shown, from 1. */
  position: z.number().int().positive(),
});

export type AnswerBody = z.infer<typeof answerBodySchema>;

/** Result of POST /v1/sessions/:id/finish. */
export const sessionResultSchema = z.object({
  questionCount: z.number().int(),
  answered: z.number().int(),
  errorCount: z.number().int(),
  /** Exams and lesson quizzes only: whether the learner passed. */
  passed: z.boolean().nullable(),
});

export type SessionResult = z.infer<typeof sessionResultSchema>;

/** One road-sign image and the true statements that explain it (GET /v1/licences/:l/signs). */
export const signSchema = z.object({
  imageKey: z.string(),
  chapterId: z.number().int(),
  /** Chapter number in the licence's syllabus, for grouping. */
  chapterPosition: z.number().int(),
  statements: z.array(
    z.object({ id: z.number().int(), textIt: z.string(), translation: z.string().nullable() }),
  ),
});

export type Sign = z.infer<typeof signSchema>;

/** Query of the exam endpoint: `count` asks for a shorter practice quiz (e.g. the website's). */
export const examQuerySchema = localeQuerySchema.extend({
  count: z.coerce.number().int().positive().optional(),
});

/** GET /v1/licences/:licence/progress: the signed-in learner's progress for one licence. */
export const progressSchema = z.object({
  /** Distinct questions answered at least once. */
  questionsSeen: z.number().int(),
  /** Of those, how many the latest answer got right. */
  questionsCorrect: z.number().int(),
  totalQuestions: z.number().int(),
  exams: z.array(
    z.object({
      id: z.number().int(),
      finishedAt: z.string(),
      questionCount: z.number().int(),
      errorCount: z.number().int(),
      passed: z.boolean(),
    }),
  ),
  chapters: z.array(
    z.object({
      chapterId: z.number().int(),
      position: z.number().int(),
      /** Stable key, e.g. "official-b-02" (see CHAPTER_INFO). */
      slug: z.string(),
      titleIt: z.string(),
      title: z.string().nullable(),
      total: z.number().int(),
      seen: z.number().int(),
      correct: z.number().int(),
    }),
  ),
});

export type Progress = z.infer<typeof progressSchema>;
