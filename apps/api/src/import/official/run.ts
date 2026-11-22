/**
 * Import the Ministry's official question lists into the database.
 *
 *   pnpm content:import            # all sources
 *   pnpm content:import --only=b   # one source
 *   pnpm content:import --dry-run  # parse and report, no database writes
 *
 * Needs `pdftohtml` (poppler: `brew install poppler`). Files are cached in storage/official,
 * images are written to MEDIA_DIR/official/<content-hash>.<ext>. Sources marked inactive in
 * sources.ts are stored but not placed in any syllabus.
 */
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, extname, join, resolve } from "node:path";
import { promisify } from "node:util";
import { and, eq, inArray, isNotNull, like, sql } from "drizzle-orm";
import { createDb, type Db } from "../../db/client";
import { chapterLicences, chapters, chapterTranslations, questions } from "../../db/schema";
import { env } from "../../env";
import { mapFigures } from "./figures";
import { type OfficialStatement, parseListatoXml } from "./parse";
import { parseListatoTxt } from "./parse-txt";
import { chapterKeyOf, type PlannedChapter, planChapters } from "./plan";
import { OFFICIAL_SOURCES, type OfficialSource } from "./sources";

const run = promisify(execFile);
const CACHE_DIR = resolve("storage/official");
const SAMPLE_CHAPTER_SLUG = "sample-definizioni-stradali";
const BATCH = 500;

async function download(source: OfficialSource): Promise<string> {
  await mkdir(CACHE_DIR, { recursive: true });
  const path = join(CACHE_DIR, `${source.key}.${source.format}`);
  if (existsSync(path)) return path;
  console.log(`  downloading ${source.url}`);
  // curl rather than fetch: mit.gov.it omits an intermediate certificate, which macOS curl
  // resolves on its own while Node's TLS stack rejects the connection.
  await run("curl", [
    "-fsSL",
    "--max-time",
    "300",
    "-A",
    "Mozilla/5.0 (H&H Patente)",
    "-o",
    path,
    source.url,
  ]);
  return path;
}

async function convert(pdfPath: string, workDir: string): Promise<string> {
  await run("pdftohtml", ["-xml", "-q", "-nodrm", pdfPath, join(workDir, "p")], {
    maxBuffer: 1 << 30,
  });
  return readFile(join(workDir, "p.xml"), "utf8");
}

/** Copy an extracted image into the media folder under a content-hash name; return its key. */
async function storeImage(workDir: string, src: string, cache: Map<string, string>) {
  const cached = cache.get(src);
  if (cached) return cached;
  const file = join(workDir, basename(src));
  const bytes = await readFile(file);
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 24);
  const key = `official/${hash}${extname(src).toLowerCase()}`;
  const target = join(resolve(env.MEDIA_DIR), key);
  if (!existsSync(target)) {
    await mkdir(join(resolve(env.MEDIA_DIR), "official"), { recursive: true });
    await copyFile(file, target);
  }
  cache.set(src, key);
  return key;
}

function report(source: OfficialSource, statements: OfficialStatement[], plan: PlannedChapter[]) {
  const keyOf = chapterKeyOf(source);
  const withImage = statements.filter((s) => s.imageSrc).length;
  const empty = statements.filter((s) => !s.text).length;
  const numbers = new Set(statements.map((s) => s.number));
  console.log(
    `  ${statements.length} statements, ${plan.length} chapters, ${withImage} with image, ` +
      `${empty} empty, ${statements.length - numbers.size} duplicate numbers`,
  );
  for (const chapter of plan) {
    const count = statements.filter((s) => keyOf(s.topic) === chapter.key).length;
    const where = chapter.placements.map((p) => `${p.licence}#${p.position}`).join(" ");
    console.log(`   ${String(chapter.index).padStart(2)}. ${chapter.title} (${count}) [${where}]`);
  }
  if (empty > 0) throw new Error(`${source.key}: ${empty} statements have no text`);
}

async function removeSampleContent(db: Db) {
  const [sample] = await db
    .select({ id: chapters.id })
    .from(chapters)
    .where(eq(chapters.slug, SAMPLE_CHAPTER_SLUG));
  if (!sample) return;
  await db.delete(questions).where(eq(questions.chapterId, sample.id));
  await db.delete(chapters).where(eq(chapters.id, sample.id));
  console.log("Removed the development sample chapter.");
}

async function importSource(
  db: Db,
  source: OfficialSource,
  statements: OfficialStatement[],
  plan: PlannedChapter[],
  imageKeyOf: (s: OfficialStatement) => string | null,
) {
  const keyOf = chapterKeyOf(source);
  await db.transaction(async (tx) => {
    const chapterIds = new Map<string, number>();
    for (const { key, index, title, placements } of plan) {
      const slug = `official-${source.key}-${String(index).padStart(2, "0")}`;
      const [row] = await tx
        .insert(chapters)
        .values({ slug })
        .onConflictDoUpdate({ target: chapters.slug, set: { updatedAt: new Date() } })
        .returning({ id: chapters.id });
      if (!row) throw new Error(`Could not upsert chapter ${slug}`);
      chapterIds.set(key, row.id);

      await tx
        .insert(chapterTranslations)
        .values({ chapterId: row.id, locale: "it", title })
        .onConflictDoUpdate({
          target: [chapterTranslations.chapterId, chapterTranslations.locale],
          set: { title: sql`excluded.title` },
        });
      await tx.delete(chapterLicences).where(eq(chapterLicences.chapterId, row.id));
      if (source.active) {
        await tx
          .insert(chapterLicences)
          .values(placements.map((p) => ({ chapterId: row.id, ...p })));
      }
    }

    for (let i = 0; i < statements.length; i += BATCH) {
      const rows = statements.slice(i, i + BATCH).map((s) => ({
        // biome-ignore lint/style/noNonNullAssertion: every topic got a chapter above.
        chapterId: chapterIds.get(keyOf(s.topic))!,
        ministerialCode: `${source.key}:${s.number}`,
        groupCode: s.quesito,
        textIt: s.text,
        answer: s.answer,
        imageKey: imageKeyOf(s),
        licences: source.statementLicences?.(s.topic) ?? null,
      }));
      await tx
        .insert(questions)
        .values(rows)
        .onConflictDoUpdate({
          target: questions.ministerialCode,
          set: {
            chapterId: sql`excluded.chapter_id`,
            groupCode: sql`excluded.group_code`,
            textIt: sql`excluded.text_it`,
            answer: sql`excluded.answer`,
            imageKey: sql`excluded.image_key`,
            licences: sql`excluded.licences`,
            updatedAt: new Date(),
          },
        });
    }
  });
}

/** Images for a list that cites figure numbers, recovered from an already imported list. */
async function recoverFigures(db: Db, source: OfficialSource, statements: OfficialStatement[]) {
  if (!source.figuresFrom) return () => null;
  const current = await db
    .select({ text: questions.textIt, answer: questions.answer, imageKey: questions.imageKey })
    .from(questions)
    .where(
      and(
        like(questions.ministerialCode, `${source.figuresFrom}:%`),
        isNotNull(questions.imageKey),
      ),
    );
  if (current.length === 0) {
    throw new Error(`Import "${source.figuresFrom}" first: ${source.key} reuses its images`);
  }
  const { matched, unmatched } = mapFigures(
    statements,
    current.map((c) => ({ ...c, imageKey: c.imageKey ?? "" })),
  );
  const withFigure = statements.filter((s) => s.figure);
  const covered = withFigure.filter((s) => s.figure && matched.has(s.figure)).length;
  console.log(
    `  figures: ${matched.size} matched, ${unmatched.size} without a confident match; ` +
      `${covered}/${withFigure.length} statements with a figure get an image`,
  );
  const reportPath = join(CACHE_DIR, `${source.key}-unmatched-figures.json`);
  await writeFile(
    reportPath,
    JSON.stringify(
      [...unmatched].map(([figure, reason]) => ({
        figure,
        reason,
        example: statements.find((s) => s.figure === figure)?.text,
      })),
      null,
      2,
    ),
  );
  console.log(`  unmatched figures listed in ${reportPath}`);
  return (s: OfficialStatement) => (s.figure ? (matched.get(s.figure)?.imageKey ?? null) : null);
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const only = args.find((a) => a.startsWith("--only="))?.slice("--only=".length);
  // Inactive sources first, so a source being switched off releases its syllabus positions;
  // lists that borrow images from another source last, once that source is in the database.
  const order = (s: OfficialSource) => (s.figuresFrom ? 2 : s.active ? 1 : 0);
  const sources = OFFICIAL_SOURCES.filter((s) => !only || s.key === only).sort(
    (a, b) => order(a) - order(b),
  );
  if (sources.length === 0) throw new Error(`Unknown source: ${only}`);

  const { db, pool } = createDb(env.DATABASE_URL);
  try {
    if (!dryRun) await removeSampleContent(db);
    for (const source of sources) {
      console.log(`\n[${source.key}]${source.active ? "" : " (inactive: stored, not shown)"}`);
      const file = await download(source);
      const workDir = await mkdtemp(join(tmpdir(), `hh-listato-${source.key}-`));
      try {
        const statements =
          source.format === "pdf"
            ? parseListatoXml(await convert(file, workDir))
            : parseListatoTxt(await readFile(file, "utf8"));
        const plan = planChapters(source, statements);
        report(source, statements, plan);

        let imageKeyOf: (s: OfficialStatement) => string | null;
        if (source.format === "pdf") {
          const imageKeys = new Map<string, string>();
          if (!dryRun) {
            for (const s of statements) {
              if (s.imageSrc) await storeImage(workDir, s.imageSrc, imageKeys);
            }
            console.log(`  ${new Set(imageKeys.values()).size} distinct images stored`);
          }
          imageKeyOf = (s) => (s.imageSrc ? (imageKeys.get(s.imageSrc) ?? null) : null);
        } else {
          imageKeyOf = await recoverFigures(db, source, statements);
        }
        if (dryRun) continue;

        await importSource(db, source, statements, plan, imageKeyOf);

        const codes = statements.map((s) => `${source.key}:${s.number}`);
        const [{ count } = { count: 0 }] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(questions)
          .where(inArray(questions.ministerialCode, codes));
        console.log(`  imported: ${count} questions in the database for this source`);
      } finally {
        await rm(workDir, { recursive: true, force: true });
      }
    }
  } finally {
    await pool.end();
  }
}

await main();
