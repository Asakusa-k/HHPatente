/**
 * Load lesson drafts from content/lessons/<chapter slug>/<locale>.md into chapter_lessons.
 *   pnpm --filter @hhpatente/api content:lessons            # only fills lessons not written yet
 *   pnpm --filter @hhpatente/api content:lessons --force    # replace the text (videos are kept)
 * Lessons edited in the dashboard are kept unless --force is given.
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { LESSON_MAX_LENGTH, localeSchema } from "@hhpatente/shared";
import { eq, sql } from "drizzle-orm";
import { createDb } from "../db/client";
import { chapterLessons, chapters } from "../db/schema";
import { env } from "../env";

const CONTENT_DIR = fileURLToPath(new URL("../../content/lessons", import.meta.url));
const force = process.argv.includes("--force");

const { db, pool } = createDb(env.DATABASE_URL);
let written = 0;
let skipped = 0;
try {
  for (const slug of (await readdir(CONTENT_DIR, { withFileTypes: true }))
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()) {
    const [chapter] = await db
      .select({ id: chapters.id })
      .from(chapters)
      .where(eq(chapters.slug, slug));
    if (!chapter) {
      console.warn(`No chapter with slug ${slug}; skipped.`);
      continue;
    }
    for (const file of (await readdir(join(CONTENT_DIR, slug))).filter((f) => f.endsWith(".md"))) {
      const locale = localeSchema.parse(file.replace(/\.md$/, ""));
      const body = (await readFile(join(CONTENT_DIR, slug, file), "utf8")).trim();
      if (!body || body.length > LESSON_MAX_LENGTH) throw new Error(`${slug}/${file}: bad length`);
      const inserted = await db
        .insert(chapterLessons)
        .values({ chapterId: chapter.id, locale, body })
        .onConflictDoUpdate({
          target: [chapterLessons.chapterId, chapterLessons.locale],
          set: { body },
          // Without --force, only fill a version that has no text yet (e.g. only a video).
          setWhere: force ? undefined : sql`${chapterLessons.body} is null`,
        })
        .returning({ chapterId: chapterLessons.chapterId });
      if (inserted.length) written++;
      else skipped++;
    }
  }
  console.log(`Lessons written: ${written}, kept as they were: ${skipped}.`);
} finally {
  await pool.end();
}
