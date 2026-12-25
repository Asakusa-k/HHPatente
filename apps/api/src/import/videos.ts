/**
 * Register the video lessons in VIDEO_DIR (<licence>/chapter-NN/*.mp4) in chapter_videos.
 *   pnpm --filter @hhpatente/api content:videos               # spoken language: Urdu
 *   pnpm --filter @hhpatente/api content:videos --locale pa   # another spoken language
 * Safe to re-run after adding or removing files: see importVideos().
 */
import { resolve } from "node:path";
import { localeSchema } from "@hhpatente/shared";
import { createDb } from "../db/client";
import { env } from "../env";
import { importVideos } from "./video-library";

const flag = process.argv.indexOf("--locale");
const locale = localeSchema.parse(flag === -1 ? "ur" : process.argv[flag + 1]);

const { db, pool } = createDb(env.DATABASE_URL);
try {
  const videoDir = resolve(env.VIDEO_DIR);
  const result = await importVideos(db, videoDir, locale);
  console.log(`Videos registered: ${result.written}, removed: ${result.removed}.`);
  if (result.skipped.length) {
    console.warn(`Folders with no matching chapter, skipped: ${result.skipped.join(", ")}`);
  }
} finally {
  await pool.end();
}
