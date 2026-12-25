import { z } from "zod";
import { licenceCategorySchema } from "./exam";
import { localeSchema } from "./i18n";
import { quizQuestionSchema } from "./quiz";

/**
 * Lesson text uses a small Markdown subset, rendered the same way by the dashboard and the app:
 * `## Heading`, `- bullet` lines, `**bold**`, and blank lines between paragraphs.
 */
export const LESSON_MAX_LENGTH = 40_000;

/** One part of a chapter's own video lessons (our uploaded videos, not an external link). */
export const chapterVideoSchema = z.object({
  id: z.number().int(),
  /** 1-based order within the chapter. */
  position: z.number().int().positive(),
  /** Topic as the teacher named it (usually Italian); null when none. */
  title: z.string().nullable(),
  /** Book pages covered, e.g. "682–683"; null when unknown. */
  pages: z.string().nullable(),
  /** Spoken language. */
  locale: localeSchema,
  /** Streaming link, valid for about a day; fetch the lesson again for a fresh one. */
  url: z.string(),
  /** Length in whole seconds; null when the file could not be read. */
  durationSeconds: z.number().int().nonnegative().nullable(),
  /** Where the signed-in learner got to; null when they never started it. */
  progress: z
    .object({ positionSeconds: z.number().int().nonnegative(), completed: z.boolean() })
    .nullable(),
});

export type ChapterVideo = z.infer<typeof chapterVideoSchema>;

/** Number of video parts per chapter id (GET /v1/licences/:licence/video-counts, public). */
export const videoCountsSchema = z.record(z.string(), z.number().int());

export type VideoCounts = z.infer<typeof videoCountsSchema>;

/** PUT /v1/videos/:id/progress: how far the learner got. Once completed, a part stays completed. */
export const videoProgressInputSchema = z.object({
  positionSeconds: z.number().int().nonnegative(),
  completed: z.boolean().default(false),
});

export type VideoProgressInput = z.input<typeof videoProgressInputSchema>;

/**
 * GET /v1/licences/:licence/video-progress (signed in): watched parts per chapter id, with the
 * same keys as the video counts.
 */
export const videoWatchedSchema = z.record(z.string(), z.number().int());

export type VideoWatched = z.infer<typeof videoWatchedSchema>;

/** A part counts as watched from this share of its length (closing words can be skipped). */
export const VIDEO_WATCHED_SHARE = 0.95;

/** True when this position means the learner has seen the part. */
export function isVideoWatched(positionSeconds: number, durationSeconds: number | null): boolean {
  return !!durationSeconds && positionSeconds >= durationSeconds * VIDEO_WATCHED_SHARE;
}

/**
 * Where to start a part: where the learner stopped, unless they finished it or had barely
 * started (then from the beginning). A few seconds back, so they hear the sentence again.
 */
export function videoResumeAt(
  progress: { positionSeconds: number; completed: boolean } | null,
  durationSeconds: number | null,
): number {
  if (!progress || progress.completed || progress.positionSeconds < 15) return 0;
  if (durationSeconds && progress.positionSeconds > durationSeconds - 15) return 0;
  return Math.max(0, progress.positionSeconds - 3);
}

/** Video length for lists: "26:05", or "1:04:10" from an hour. */
export function formatVideoDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const two = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
}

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
  /** The chapter's own video parts in order, in any spoken language; empty when none. */
  videos: z.array(chapterVideoSchema),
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
  updatedAt: z.string(),
});

export type AdminLesson = z.infer<typeof adminLessonSchema>;

/** PUT /v1/admin/chapters/:id/lessons/:locale. Both empty removes that language version. */
export const lessonUpdateSchema = z.object({
  body: z.string().trim().max(LESSON_MAX_LENGTH).nullable(),
  videoUrl: z.url({ protocol: /^https$/ }).nullable(),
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
  /** The chapter has video parts; all of them must be watched before the quiz. */
  hasVideos: z.boolean(),
  /** Every video part of the chapter was watched (see `videoProgressInputSchema`). */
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
