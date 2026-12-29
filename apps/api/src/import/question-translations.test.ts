import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { questions, questionTranslations } from "../db/schema";
import { createTestApp } from "../test/test-app";
import { importTranslations, translationFileSchema } from "./question-translations";

let ctx: Awaited<ReturnType<typeof createTestApp>>;
let id: number;

const entry = (word: string) => ({
  it: `${word} it`,
  en: [`${word} en`, "why"] as [string, string],
  pa: [`${word} pa`, "why"] as [string, string],
  ur: [`${word} ur`, "why"] as [string, string],
  hi: [`${word} hi`, "why"] as [string, string],
  ps: [`${word} ps`, "why"] as [string, string],
});

beforeAll(async () => {
  ctx = await createTestApp();
  const [chapter] = await ctx.db.select({ id: questions.chapterId }).from(questions).limit(1);
  const [row] = await ctx.db
    .insert(questions)
    .values({ chapterId: chapter?.id ?? 0, ministerialCode: "t:1", textIt: "Prova", answer: true })
    .returning({ id: questions.id });
  id = row?.id ?? 0;
});

afterAll(async () => {
  await ctx.close();
});

describe("importTranslations", () => {
  const english = async () =>
    (
      await ctx.db
        .select()
        .from(questionTranslations)
        .where(eq(questionTranslations.questionId, id))
    ).find((t) => t.locale === "en")?.text;

  it("fills what is missing, keeps edits, and replaces only with force", async () => {
    expect(await importTranslations(ctx.db, { "t:1": entry("a"), "t:404": entry("x") })).toEqual({
      written: 5,
      kept: 0,
      unknown: ["t:404"],
    });
    expect(await english()).toBe("a en");

    expect(await importTranslations(ctx.db, { "t:1": entry("b") })).toMatchObject({ kept: 5 });
    expect(await english()).toBe("a en");
    const [q] = await ctx.db.select().from(questions).where(eq(questions.id, id));
    expect(q?.explanationIt).toBe("a it");

    await importTranslations(ctx.db, { "t:1": entry("b") }, true);
    expect(await english()).toBe("b en");
  });

  it("takes translations alone, and adds explanations later without touching the text", async () => {
    const texts = { en: "one en", pa: "one pa", ur: "one ur", hi: "one hi" };
    await ctx.db.delete(questionTranslations).where(eq(questionTranslations.questionId, id));
    const alone = translationFileSchema.parse({ "t:1": texts });
    expect(await importTranslations(ctx.db, alone)).toMatchObject({ written: 4, kept: 0 });
    expect(await importTranslations(ctx.db, alone)).toMatchObject({ written: 0, kept: 4 });

    // The four get their explanation, Pashto is new.
    expect(await importTranslations(ctx.db, { "t:1": entry("c") })).toMatchObject({ written: 5 });
    const rows = () =>
      ctx.db.select().from(questionTranslations).where(eq(questionTranslations.questionId, id));
    expect((await rows()).find((t) => t.locale === "en")).toMatchObject({
      text: "one en",
      explanation: "why",
    });

    await importTranslations(ctx.db, alone, true);
    expect((await rows()).find((t) => t.locale === "en")?.explanation).toBe("why");
  });

  it("has valid content files", async () => {
    const dir = join(import.meta.dirname, "../../content/questions");
    for (const name of await readdir(dir, { recursive: true })) {
      if (!name.endsWith(".json")) continue;
      const file = JSON.parse(await readFile(join(dir, name), "utf8"));
      expect(translationFileSchema.safeParse(file).error, name).toBeUndefined();
    }
  });
});
