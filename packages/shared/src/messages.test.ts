import { describe, expect, it } from "vitest";
import { LOCALES } from "./i18n";
import { format, MESSAGES } from "./messages";

function placeholders(value: unknown): string[] {
  if (typeof value === "string")
    return [...value.matchAll(/\{(\w+)\}/g)].map((m) => m[1] ?? "").sort();
  return Object.values(value as object).flatMap(placeholders);
}

describe("MESSAGES", () => {
  it("uses the same placeholders in every language as in English", () => {
    for (const locale of LOCALES) {
      expect(placeholders(MESSAGES[locale]), locale).toEqual(placeholders(MESSAGES.en));
    }
  });
});

describe("format", () => {
  it("fills placeholders and leaves unknown ones visible", () => {
    expect(format("{n} questions, {x}", { n: 3 })).toBe("3 questions, {x}");
  });
});
