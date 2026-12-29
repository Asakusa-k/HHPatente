/**
 * Load question translations and explanations from content/questions/<chapter slug>/*.json.
 *   pnpm --filter @hhpatente/api content:translations            # only fills what is missing
 *   pnpm --filter @hhpatente/api content:translations --force    # replace existing ones too
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createDb } from "../db/client";
import { env } from "../env";
import { importTranslations, translationFileSchema } from "./question-translations";

const CONTENT_DIR = fileURLToPath(new URL("../../content/questions", import.meta.url));
const force = process.argv.includes("--force");

const { db, pool } = createDb(env.DATABASE_URL);
try {
  const names = (await readdir(CONTENT_DIR, { recursive: true }))
    .filter((f) => f.endsWith(".json"))
    .sort();
  // Check every file before writing anything.
  const files = await Promise.all(
    names.map(async (name) =>
      translationFileSchema.parse(JSON.parse(await readFile(join(CONTENT_DIR, name), "utf8"))),
    ),
  );
  let written = 0;
  let kept = 0;
  for (const [i, file] of files.entries()) {
    const result = await importTranslations(db, file, force);
    written += result.written;
    kept += result.kept;
    if (result.unknown.length) console.warn(`${names[i]}: unknown ${result.unknown.join(", ")}`);
  }
  console.log(`Translations written: ${written}, kept as they were: ${kept}.`);
} finally {
  await pool.end();
}
