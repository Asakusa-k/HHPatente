import { z } from "zod";
import { licenceCategorySchema } from "./exam";
import { localeSchema } from "./i18n";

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
