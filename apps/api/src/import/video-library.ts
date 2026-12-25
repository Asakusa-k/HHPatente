import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { type Locale, licenceCategorySchema } from "@hhpatente/shared";
import { and, eq, notInArray } from "drizzle-orm";
import type { Db } from "../db/client";
import { chapterLicences, chapterVideos } from "../db/schema";
import { mp4DurationSeconds } from "./mp4";
import { parseVideoFileName } from "./video-files";

export interface VideoImportResult {
  written: number;
  removed: number;
  /** Folders with no matching chapter, e.g. "b/chapter-31". */
  skipped: string[];
}

/**
 * Sync chapter_videos with the files in `videoDir`, laid out as
 * <licence>/chapter-NN/*.mp4 (NN = the chapter's number in that licence's syllabus).
 * Videos are matched by path, ordered by the first book page in their name, and rows whose
 * file is gone are removed. Refuses to run on an empty folder, so a wrong path can't wipe
 * the table.
 */
export async function importVideos(
  db: Db,
  videoDir: string,
  locale: Locale,
): Promise<VideoImportResult> {
  const seen: string[] = [];
  const skipped: string[] = [];
  let written = 0;

  for (const licenceDir of await subfolders(videoDir)) {
    const licence = licenceCategorySchema.safeParse(licenceDir.toUpperCase());
    if (!licence.success) {
      skipped.push(licenceDir);
      continue;
    }
    for (const chapterDir of await subfolders(join(videoDir, licenceDir))) {
      const position = Number(/^chapter-(\d+)$/.exec(chapterDir)?.[1]);
      const [placement] = position
        ? await db
            .select({ chapterId: chapterLicences.chapterId })
            .from(chapterLicences)
            .where(
              and(
                eq(chapterLicences.licence, licence.data),
                eq(chapterLicences.position, position),
              ),
            )
        : [];
      if (!placement) {
        skipped.push(`${licenceDir}/${chapterDir}`);
        continue;
      }

      const dir = join(videoDir, licenceDir, chapterDir);
      const files = (await readdir(dir)).filter((f) => /\.mp4$/i.test(f));
      const parsed = files
        .map((name) => ({ name, ...parseVideoFileName(name) }))
        .sort(
          (a, b) =>
            (a.firstPage ?? Number.MAX_SAFE_INTEGER) - (b.firstPage ?? Number.MAX_SAFE_INTEGER) ||
            a.name.localeCompare(b.name),
        );

      for (const [i, video] of parsed.entries()) {
        const file = `${licenceDir}/${chapterDir}/${video.name}`;
        const path = join(dir, video.name);
        const { size } = await stat(path);
        const seconds = await mp4DurationSeconds(path).catch(() => null);
        const values = {
          chapterId: placement.chapterId,
          locale,
          position: i + 1,
          title: video.title,
          pages: video.pages,
          sizeBytes: size,
          durationSeconds: seconds === null ? null : Math.round(seconds),
        };
        await db
          .insert(chapterVideos)
          .values({ ...values, file })
          .onConflictDoUpdate({ target: chapterVideos.file, set: values });
        seen.push(file);
        written++;
      }
    }
  }

  if (seen.length === 0) {
    throw new Error(`No videos found in ${videoDir}; nothing was changed.`);
  }
  const removed = await db
    .delete(chapterVideos)
    .where(notInArray(chapterVideos.file, seen))
    .returning({ id: chapterVideos.id });

  return { written, removed: removed.length, skipped };
}

async function subfolders(dir: string): Promise<string[]> {
  return (await readdir(dir, { withFileTypes: true }))
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}
