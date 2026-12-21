import { z } from "zod";
import { licenceCategorySchema } from "./exam";
import { localeSchema } from "./i18n";
import { quizQuestionSchema } from "./quiz";

/**
 * Lesson text uses a small Markdown subset, rendered the same way by the dashboard and the app:
 * `## Heading`, `- bullet` lines, `**bold**`, and blank lines between paragraphs.
 */
export const LESSON_MAX_LENGTH = 40_000;

/** The reading material of one chapter (GET /v1/licences/:licence/chapters/:id/lesson). */
export const lessonSchema = z.object({
  chapterId: z.number().int(),
  licence: licenceCategorySchema,
  position: z.number().int().positive(),
  /** Stable key, e.g. "official-b-02" (see CHAPTER_INFO). */
  slug: z.string(),
  titleIt: z.string(),
  /** Chapter title in the requested locale; null when not translated yet. */
  title: z.string().nullable(),
  /** Italian lesson text; null until written. */
  bodyIt: z.string().nullable(),
  /** Lesson in the requested locale (null for Italian or when not translated yet). */
  body: z.string().nullable(),
  /** Video for the requested locale, else the Italian one; null when there is none yet. */
  videoUrl: z.string().nullable(),
  /**
   * True when the lesson has a video on our own server (streamed with HLS, see
   * GET /v1/licences/:licence/chapters/:id/video). Takes precedence over `videoUrl`.
   */
  hasStream: z.boolean(),
  /** Where the learner is with this lesson (watched, quiz passed, locked). */
  status: z.lazy(() => lessonStatusSchema),
  /** Questions in this lesson's quiz (fewer when the chapter has fewer). */
  quizSize: z.number().int().nonnegative(),
});

export type Lesson = z.infer<typeof lessonSchema>;

/** One language version of a lesson, for the admin editor. */
export const adminLessonSchema = z.object({
  locale: localeSchema,
  body: z.string().nullable(),
  videoUrl: z.string().nullable(),
  /** Folder of the HLS video under the API's VIDEO_DIR, e.g. "b/01/it" (see VIDEO_KEY_PATTERN). */
  videoKey: z.string().nullable(),
  updatedAt: z.string(),
});

export type AdminLesson = z.infer<typeof adminLessonSchema>;

/**
 * Folder of a lesson video on our server, relative to VIDEO_DIR: lowercase path segments of
 * letters, digits, "-" and "_", e.g. "b/01/it". The folder holds `index.m3u8` (HLS).
 */
export const VIDEO_KEY_PATTERN = /^[a-z0-9][a-z0-9_-]*(?:\/[a-z0-9][a-z0-9_-]*){0,5}$/;

/** File name of the HLS playlist inside a video folder. */
export const VIDEO_PLAYLIST = "index.m3u8";

/**
 * PUT /v1/admin/chapters/:id/lessons/:locale. All empty removes that language version.
 * `videoKey` left out keeps the current value.
 */
export const lessonUpdateSchema = z.object({
  body: z.string().trim().max(LESSON_MAX_LENGTH).nullable(),
  videoUrl: z.url({ protocol: /^https$/ }).nullable(),
  videoKey: z
    .string()
    .trim()
    .toLowerCase()
    .regex(VIDEO_KEY_PATTERN)
    .nullable()
    .optional()
    .or(z.literal("").transform(() => null)),
});

export type LessonUpdate = z.infer<typeof lessonUpdateSchema>;

/**
 * The quiz after each lesson: questions drawn from the lesson's chapter, and the share of right
 * answers needed to pass it.
 */
export const LESSON_QUIZ = { questionCount: 10, passPercent: 80 } as const;

/**
 * When true, a lesson opens only once the quiz of the previous lesson (in syllabus order) is
 * passed. Admins can always open every lesson.
 */
export const LESSONS_IN_ORDER = true;

/** Score of a quiz in whole percent. */
export function quizScore(questionCount: number, errorCount: number): number {
  if (questionCount <= 0) return 0;
  return Math.round(((questionCount - errorCount) / questionCount) * 100);
}

/** Whether a lesson quiz with this many mistakes is passed (see LESSON_QUIZ). */
export function isLessonQuizPassed(questionCount: number, errorCount: number): boolean {
  if (questionCount <= 0) return false;
  return (questionCount - errorCount) * 100 >= LESSON_QUIZ.passPercent * questionCount;
}

/** A learner's state for one lesson (GET /v1/licences/:licence/lessons). */
export const lessonStatusSchema = z.object({
  chapterId: z.number().int(),
  position: z.number().int().positive(),
  /** The lesson has a video on our server, which must be watched before the quiz. */
  hasStream: z.boolean(),
  /** The server video was watched to the end at least once. */
  watched: z.boolean(),
  /** The lesson quiz was passed at least once. */
  passed: z.boolean(),
  /** Best lesson quiz score in percent; null before the first attempt. */
  bestScore: z.number().int().nullable(),
  /** Locked until the previous lesson's quiz is passed (see LESSONS_IN_ORDER). */
  locked: z.boolean(),
});

export type LessonStatus = z.infer<typeof lessonStatusSchema>;

/**
 * Which lessons are locked, for lessons in syllabus order: each one needs the previous lesson's
 * quiz passed. `unlockAll` (admins, or LESSONS_IN_ORDER off) opens everything.
 */
export function lessonLocks(passed: readonly boolean[], unlockAll = !LESSONS_IN_ORDER): boolean[] {
  return passed.map((_, i) => !unlockAll && i > 0 && !passed[i - 1]);
}

/** The short-lived address of a lesson video (GET /v1/licences/:licence/chapters/:id/video). */
export const lessonVideoSchema = z.object({
  /** HLS playlist URL, signed; works until `expiresAt`. */
  url: z.string(),
  expiresAt: z.string(),
});

export type LessonVideo = z.infer<typeof lessonVideoSchema>;

/** POST /v1/licences/:licence/chapters/:id/lesson-quiz: a new attempt at the lesson quiz. */
export const lessonQuizSchema = z.object({
  /** Quiz session: answer with PUT /v1/sessions/:id/answers/:questionId, then finish it. */
  sessionId: z.number().int(),
  passPercent: z.number().int(),
  questions: z.array(quizQuestionSchema),
});

export type LessonQuiz = z.infer<typeof lessonQuizSchema>;

/** A run of lesson text, bold or not. */
export interface LessonSpan {
  text: string;
  bold: boolean;
}

export type LessonBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; spans: LessonSpan[] }
  | { type: "list"; items: LessonSpan[][] };

function spans(text: string): LessonSpan[] {
  // "**" toggles bold; an unmatched marker is kept as text.
  const parts = text.split("**");
  if (parts.length % 2 === 0) return [{ text, bold: false }];
  return parts.map((part, i) => ({ text: part, bold: i % 2 === 1 })).filter((s) => s.text);
}

/** Parse lesson text (see LESSON_MAX_LENGTH) into blocks for rendering. */
export function parseLesson(source: string): LessonBlock[] {
  const blocks: LessonBlock[] = [];
  for (const chunk of source.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    const lines = chunk
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    let paragraph: string[] = [];
    let list: LessonSpan[][] = [];
    const flush = () => {
      if (paragraph.length) blocks.push({ type: "paragraph", spans: spans(paragraph.join(" ")) });
      if (list.length) blocks.push({ type: "list", items: list });
      paragraph = [];
      list = [];
    };
    for (const line of lines) {
      if (line.startsWith("## ")) {
        flush();
        blocks.push({ type: "heading", text: line.slice(3).trim() });
      } else if (line.startsWith("- ")) {
        if (paragraph.length) flush();
        list.push(spans(line.slice(2).trim()));
      } else {
        if (list.length) flush();
        paragraph.push(line);
      }
    }
    flush();
  }
  return blocks;
}

/** The YouTube video id of a youtube.com / youtu.be URL, so it can be embedded; else null. */
// A plain pattern rather than `URL`, whose React Native version lacks searchParams.
const YOUTUBE =
  /^https?:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{6,20})(?:[?&#/]|$)/;

export function youtubeId(url: string): string | null {
  return YOUTUBE.exec(url.trim())?.[1] ?? null;
}
