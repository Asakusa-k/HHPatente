import { describe, expect, it } from "vitest";
import type { OfficialStatement } from "./parse";
import { planChapters } from "./plan";
import { OFFICIAL_SOURCES, superioriLicences } from "./sources";

const superiori = OFFICIAL_SOURCES.find((s) => s.key === "superiori");

function statement(quesito: string, topic: string): OfficialStatement {
  return { number: quesito, quesito, topic, text: "x", answer: true, imageSrc: null };
}

describe("superioriLicences", () => {
  it("maps codes 1–4 to C, 5–7 to D, and no codes to both", () => {
    expect(superioriLicences("Trasporto di cose (1 3)")).toEqual(["C"]);
    expect(superioriLicences("Trasporto di persone (5 6)")).toEqual(["D"]);
    expect(superioriLicences("Manutenzione (3 4 6 7)")).toEqual(["C", "D"]);
    expect(superioriLicences("Impiego del cronotachigrafo")).toEqual(["C", "D"]);
  });
});

describe("planChapters for the Superiori list", () => {
  it("merges code variants into one chapter and numbers each licence's syllabus", () => {
    // biome-ignore lint/style/noNonNullAssertion: the source is defined in sources.ts.
    const plan = planChapters(superiori!, [
      statement("6001", "Cronotachigrafo"),
      statement("6002", "Trasporto (1 3)"),
      statement("6003", "Trasporto (5 6)"),
      statement("6004", "Solo autobus (6 7)"),
      statement("6005", "Solo merci (3 4)"),
    ]);
    expect(plan.map((c) => [c.title, c.placements])).toEqual([
      [
        "Cronotachigrafo",
        [
          { licence: "C", position: 1 },
          { licence: "D", position: 1 },
        ],
      ],
      [
        "Trasporto",
        [
          { licence: "C", position: 2 },
          { licence: "D", position: 2 },
        ],
      ],
      ["Solo autobus", [{ licence: "D", position: 3 }]],
      ["Solo merci", [{ licence: "C", position: 3 }]],
    ]);
  });
});
