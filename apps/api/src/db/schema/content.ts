import { LICENCE_CATEGORIES, LOCALES } from "@hhpatente/shared";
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
  unique,
} from "drizzle-orm/pg-core";

export const licenceEnum = pgEnum("licence", LICENCE_CATEGORIES);
export const localeEnum = pgEnum("locale", LOCALES);

const timestamps = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

/** A syllabus chapter, e.g. "Segnali di pericolo". Can be shared by several licences. */
export const chapters = pgTable("chapters", {
  id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  /** Stable human-readable key used by content imports, e.g. "ab-02-segnali-pericolo". */
  slug: text().notNull().unique(),
  ...timestamps,
});

/** Which licences a chapter belongs to, and its number in each licence's syllabus. */
export const chapterLicences = pgTable(
  "chapter_licences",
  {
    chapterId: bigint({ mode: "number" })
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    licence: licenceEnum().notNull(),
    position: integer().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.licence, t.chapterId] }),
    unique().on(t.licence, t.position),
    index().on(t.chapterId),
    check("chapter_licences_position_positive", sql`${t.position} > 0`),
  ],
);

/** Chapter titles in every locale, including the official Italian one. */
export const chapterTranslations = pgTable(
  "chapter_translations",
  {
    chapterId: bigint({ mode: "number" })
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    locale: localeEnum().notNull(),
    title: text().notNull(),
  },
  (t) => [primaryKey({ columns: [t.chapterId, t.locale] })],
);

/**
 * Reading material of a chapter in one locale (Italian included): lesson text and an optional
 * video. Chapters shared by several licences (C/D, CQC) share their lessons.
 */
export const chapterLessons = pgTable(
  "chapter_lessons",
  {
    chapterId: bigint({ mode: "number" })
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    locale: localeEnum().notNull(),
    /** Markdown subset, see LESSON_MAX_LENGTH in @hhpatente/shared. */
    body: text(),
    /** https URL of the chapter's video lesson in this language. */
    videoUrl: text(),
    ...timestamps,
  },
  (t) => [primaryKey({ columns: [t.chapterId, t.locale] })],
);

/**
 * Our own video lessons, several short parts per chapter, filled from the video folders by
 * `pnpm content:videos`. The files live on the server (VIDEO_DIR) and are only streamed to
 * learners who have the licence (signed links, see lib/video-links.ts).
 */
export const chapterVideos = pgTable(
  "chapter_videos",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    chapterId: bigint({ mode: "number" })
      .notNull()
      .references(() => chapters.id, { onDelete: "cascade" }),
    /** Spoken language of the video. */
    locale: localeEnum().notNull(),
    /** Order within the chapter (by the book pages it covers). */
    position: integer().notNull(),
    /** Topic as named in the file, usually in Italian; null when the file names none. */
    title: text(),
    /** Book pages covered, e.g. "682–683". */
    pages: text(),
    /** Path under VIDEO_DIR, e.g. "b/chapter-16/<name>.mp4". */
    file: text().notNull().unique(),
    sizeBytes: bigint({ mode: "number" }).notNull(),
    /** Length in whole seconds, read from the file; null when it could not be read. */
    durationSeconds: integer(),
    ...timestamps,
  },
  (t) => [index().on(t.chapterId, t.position)],
);

/** A true/false exam statement. The Italian text is the official exam wording. */
export const questions = pgTable(
  "questions",
  {
    id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    chapterId: bigint({ mode: "number" })
      .notNull()
      .references(() => chapters.id, { onDelete: "restrict" }),
    /** Identifier in the Ministry's question database, when known. */
    ministerialCode: text().unique("questions_ministerial_code_unique"),
    /** Official "Quesito" number: statements sharing it test the same topic/image. */
    groupCode: text(),
    /**
     * Licences this statement applies to, when narrower than its chapter's licences
     * (C/D chapters mix C-only, D-only and shared statements). Null = all of the chapter's licences.
     */
    licences: licenceEnum().array(),
    textIt: text().notNull(),
    explanationIt: text(),
    answer: boolean().notNull(),
    /** Storage key of the question's image (road sign, intersection...), if any. */
    imageKey: text(),
    ...timestamps,
  },
  (t) => [index().on(t.chapterId)],
);

/** Translation and explanation of a question in one non-Italian locale. */
export const questionTranslations = pgTable(
  "question_translations",
  {
    questionId: bigint({ mode: "number" })
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    locale: localeEnum().notNull(),
    text: text().notNull(),
    explanation: text(),
    ...timestamps,
  },
  (t) => [
    primaryKey({ columns: [t.questionId, t.locale] }),
    // Italian lives on `questions` itself (official text + explanation_it).
    check("question_translations_not_italian", sql`${t.locale} <> 'it'`),
  ],
);
