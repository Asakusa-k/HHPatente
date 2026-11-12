import { describe, expect, it } from "vitest";
import { mapFigures } from "./figures";

const current = [
  { text: "Il segnale raffigurato preannuncia un dosso", answer: true, imageKey: "bump.jpg" },
  { text: "Il segnale raffigurato preannuncia una cunetta", answer: false, imageKey: "bump.jpg" },
  { text: "Il segnale raffigurato preannuncia una cunetta", answer: true, imageKey: "dip.jpg" },
  { text: "Il segnale raffigurato preannuncia un dosso", answer: false, imageKey: "dip.jpg" },
];

describe("mapFigures", () => {
  it("recovers images by wording and answer, despite false statements naming other signs", () => {
    const { matched, unmatched } = mapFigures(
      [
        { text: "Il segnale in figura preannuncia un dosso", answer: true, figure: "2" },
        { text: "Il segnale in figura preannuncia una cunetta", answer: false, figure: "2" },
        { text: "Il segnale in figura preannuncia una cunetta", answer: true, figure: "3" },
      ],
      current,
    );
    expect(matched.get("2")?.imageKey).toBe("bump.jpg");
    expect(matched.get("3")?.imageKey).toBe("dip.jpg");
    expect(unmatched.size).toBe(0);
  });

  it("leaves figures with no similar statement unmatched instead of guessing", () => {
    const { matched, unmatched } = mapFigures(
      [
        {
          text: "Le strisce bianche in figura indicano di rallentare",
          answer: true,
          figure: "534",
        },
      ],
      current,
    );
    expect(matched.size).toBe(0);
    expect(unmatched.get("534")).toMatch(/no similar statement/);
  });
});
