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

export const QUIZ_MODES = ["exam", "chapter", "practice", "mistakes"] as const;

/** exam = timed simulation with EXAM_RULES; chapter = one chapter; practice = mixed; mistakes = review errors. */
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
