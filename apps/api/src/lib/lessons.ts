import { createHmac, timingSafeEqual } from "node:crypto";
import {
  type Chapter,
  LESSON_QUIZ,
  type LessonStatus,
  type LicenceCategory,
  type Locale,
  lessonLocks,
  VIDEO_KEY_PATTERN,
  VIDEO_PLAYLIST,
} from "@hhpatente/shared";
import { and, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { chapterLessons, lessonProgress } from "../db/schema";
import { listChapters } from "./questions";

export interface LessonOverview {
  chapter: Chapter;
  status: LessonStatus;
  /** Server video folder for the locale, else the Italian one. */
  videoKey: string | null;
  quizSize: number;
}

/**
 * Every lesson of a licence's syllabus, in order, with the learner's status. Admins see every
 * lesson unlocked so they can review them.
 */
export async function lessonOverview(
  db: Db,
  licence: LicenceCategory,
  locale: Locale,
  user: { id: string; role?: string | null },
): Promise<LessonOverview[]> {
  const chapters = await listChapters(db, licence, locale);
  if (chapters.length === 0) return [];
  const ids = chapters.map((c) => c.id);

  const [videos, progress] = await Promise.all([
    db
      .select({
        chapterId: chapterLessons.chapterId,
        locale: chapterLessons.locale,
        videoKey: chapterLessons.videoKey,
      })
      .from(chapterLessons)
      .where(
        and(
          inArray(chapterLessons.chapterId, ids),
          inArray(chapterLessons.locale, locale === "it" ? ["it"] : ["it", locale]),
        ),
      ),
    db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, user.id), eq(lessonProgress.licence, licence))),
  ]);

  const videoOf = (chapterId: number) => {
    const forChapter = videos.filter((v) => v.chapterId === chapterId && v.videoKey);
    return (
      forChapter.find((v) => v.locale === locale)?.videoKey ??
      forChapter.find((v) => v.locale === "it")?.videoKey ??
      null
    );
  };
  const progressOf = new Map(progress.map((p) => [p.chapterId, p]));
  const passed = chapters.map((c) => Boolean(progressOf.get(c.id)?.passedAt));
  // A chapter without questions has no quiz to pass, so it never holds the next lesson back.
  const cleared = chapters.map((c, i) => passed[i] || c.questionCount === 0);
  const locks = user.role === "admin" ? lessonLocks(cleared, true) : lessonLocks(cleared);

  return chapters.map((chapter, i) => {
    const p = progressOf.get(chapter.id);
    const videoKey = videoOf(chapter.id);
    return {
      chapter,
      videoKey,
      quizSize: Math.min(LESSON_QUIZ.questionCount, chapter.questionCount),
      status: {
        chapterId: chapter.id,
        position: chapter.position,
        hasStream: Boolean(videoKey),
        watched: Boolean(p?.watchedAt),
        passed: passed[i] ?? false,
        bestScore: p?.bestScore ?? null,
        locked: locks[i] ?? false,
      },
    };
  });
}

/** Record that the learner watched a lesson video to the end (the first time counts). */
export async function markWatched(
  db: Db,
  userId: string,
  licence: LicenceCategory,
  chapterId: number,
) {
  await db
    .insert(lessonProgress)
    .values({ userId, licence, chapterId, watchedAt: new Date() })
    .onConflictDoUpdate({
      target: [lessonProgress.userId, lessonProgress.licence, lessonProgress.chapterId],
      set: { watchedAt: sql`coalesce(${lessonProgress.watchedAt}, now())` },
    });
}

/** Record a finished lesson quiz: keeps the best score and the first pass. */
export async function recordLessonQuiz(
  db: Db,
  userId: string,
  licence: LicenceCategory,
  chapterId: number,
  score: number,
  passed: boolean,
) {
  const now = new Date();
  await db
    .insert(lessonProgress)
    .values({ userId, licence, chapterId, bestScore: score, passedAt: passed ? now : null })
    .onConflictDoUpdate({
      target: [lessonProgress.userId, lessonProgress.licence, lessonProgress.chapterId],
      set: {
        bestScore: sql`greatest(coalesce(${lessonProgress.bestScore}, 0), ${score})`,
        passedAt: passed
          ? sql`coalesce(${lessonProgress.passedAt}, now())`
          : sql`${lessonProgress.passedAt}`,
      },
    });
}

// Signed video links. A link is /videos/<token>/index.m3u8 where the token carries the video
// folder and the expiry, signed with HMAC-SHA256. The HLS playlist refers to its quality levels
// and segments by relative paths, so they load under the same token without signing each one.

function signature(secret: string, key: string, expires: number): string {
  return createHmac("sha256", secret).update(`${key}\n${expires}`).digest("base64url");
}

/** Token for a video folder that works until `expiresAt`. */
export function videoToken(secret: string, key: string, expiresAt: Date): string {
  const expires = Math.floor(expiresAt.getTime() / 1000);
  const encodedKey = Buffer.from(key).toString("base64url");
  return `${encodedKey}.${expires}.${signature(secret, key, expires)}`;
}

/** Path of a video's playlist (append to the API's public URL). */
export function videoPath(secret: string, key: string, expiresAt: Date): string {
  return `/videos/${videoToken(secret, key, expiresAt)}/${VIDEO_PLAYLIST}`;
}

/** The video folder a token grants, or null when it is forged, malformed or expired. */
export function verifyVideoToken(secret: string, token: string, now = new Date()): string | null {
  const [encodedKey, expiresText, sig, extra] = token.split(".");
  if (!encodedKey || !expiresText || !sig || extra !== undefined) return null;
  const expires = Number(expiresText);
  if (!Number.isInteger(expires) || expires * 1000 <= now.getTime()) return null;
  const key = Buffer.from(encodedKey, "base64url").toString();
  if (!VIDEO_KEY_PATTERN.test(key)) return null;
  const expected = Buffer.from(signature(secret, key, expires));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return key;
}
