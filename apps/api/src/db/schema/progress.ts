import { QUIZ_MODES } from "@hhpatente/shared";
import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { chapters, licenceEnum, questions } from "./content";

/** Values and meaning: QUIZ_MODES in @hhpatente/shared. */
export const quizModeEnum = pgEnum("quiz_mode", QUIZ_MODES);

/** One sitting of a quiz by a learner. */
export const quizSessions = pgTable(
  "quiz_sessions",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    licence: licenceEnum().notNull(),
    mode: quizModeEnum().notNull(),
    /** Set for chapter mode. */
    chapterId: bigint({ mode: "number" }).references(() => chapters.id, { onDelete: "set null" }),
    questionCount: integer().notNull(),
    startedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    /** Null while the session is in progress. */
    finishedAt: timestamp({ withTimezone: true }),
    errorCount: integer(),
    passed: boolean(),
  },
  (t) => [
    // "My recent sessions" lists, newest first.
    index().on(t.userId, t.startedAt.desc()),
    index().on(t.chapterId),
    check("quiz_sessions_question_count_positive", sql`${t.questionCount} > 0`),
  ],
);

/** A learner's answer to one question within a session. */
export const quizAnswers = pgTable(
  "quiz_answers",
  {
    sessionId: bigint({ mode: "number" })
      .notNull()
      .references(() => quizSessions.id, { onDelete: "cascade" }),
    questionId: bigint({ mode: "number" })
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    /** Order in which the question was shown, starting at 1. */
    position: integer().notNull(),
    /** Null until answered. */
    answer: boolean(),
    isCorrect: boolean(),
    answeredAt: timestamp({ withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.sessionId, t.questionId] }), index().on(t.questionId)],
);

/** A learner's progress through the theory lessons of one licence: video watched, quiz passed. */
export const lessonProgress = pgTable(
  "lesson_progress",
  {
    userId: text()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    licence: licenceEnum().notNull(),
    chapterId: bigint({ mode: "number" })
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    /** First time the server video was watched to the end. */
    watchedAt: timestamp({ withTimezone: true }),
    /** First time the lesson quiz was passed. */
    passedAt: timestamp({ withTimezone: true }),
    /** Best lesson quiz score in percent. */
    bestScore: integer(),
    updatedAt: timestamp({ withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.licence, t.chapterId] }),
    index().on(t.chapterId),
    check(
      "lesson_progress_best_score_range",
      sql`${t.bestScore} is null or ${t.bestScore} between 0 and 100`,
    ),
  ],
);
