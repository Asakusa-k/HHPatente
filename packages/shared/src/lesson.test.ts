import { describe, expect, it } from "vitest";
import { parseLesson, youtubeId } from "./lesson";

describe("parseLesson", () => {
  it("reads headings, paragraphs, bullet lists and bold text", () => {
    const blocks = parseLesson(
      "## La strada\n\nLa **carreggiata** è la parte\ndella strada per i veicoli.\n\n- **Corsia**: una fila\n- Banchina",
    );
    expect(blocks).toEqual([
      { type: "heading", text: "La strada" },
      {
        type: "paragraph",
        spans: [
          { text: "La ", bold: false },
          { text: "carreggiata", bold: true },
          { text: " è la parte della strada per i veicoli.", bold: false },
        ],
      },
      {
        type: "list",
        items: [
          [
            { text: "Corsia", bold: true },
            { text: ": una fila", bold: false },
          ],
          [{ text: "Banchina", bold: false }],
        ],
      },
    ]);
  });

  it("keeps an unmatched bold marker as text", () => {
    expect(parseLesson("a ** b")).toEqual([
      { type: "paragraph", spans: [{ text: "a ** b", bold: false }] },
    ]);
  });
});

describe("youtubeId", () => {
  it.each([
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ?t=10", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/embed/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://example.com/video.mp4", null],
    ["not a url", null],
  ])("%s → %s", (url, id) => {
    expect(youtubeId(url)).toBe(id);
  });
});
