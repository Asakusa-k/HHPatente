import { cleanText, type OfficialStatement } from "./parse";

/**
 * Parser for the plain-text list published with MIT circular 19281/2024 (new A/B list):
 *
 *   01001)\t[550]                     block 001 of chapter 01, figure no. 550 (optional)
 *   V01)\tstatement text              V = vero (true), F = falso (false)
 *   F05)\tstatement text\t[304]       a statement can name its own figure
 *
 * Statements get `topic` = the two-digit chapter code and `figure` = the figure number;
 * the text format has no images, those are matched separately (see figures.ts).
 */
const BLOCK = /^(\d{2})(\d{3})\)\s*(?:\[(\d+)\])?\s*$/;
const STATEMENT = /^([VF])(\d+)\)\s*(.*?)\s*(?:\[(\d+)\])?\s*$/;

export function parseListatoTxt(text: string): OfficialStatement[] {
  const statements: OfficialStatement[] = [];
  let block: { code: string; chapter: string; figure: string | null } | null = null;

  for (const [i, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line) continue;

    const b = BLOCK.exec(line);
    if (b) {
      block = { code: `${b[1]}${b[2]}`, chapter: b[1] ?? "", figure: b[3] ?? null };
      continue;
    }
    const s = STATEMENT.exec(line);
    if (s && block) {
      statements.push({
        number: `${block.code}-${s[2]}`,
        quesito: block.code,
        topic: block.chapter,
        text: cleanText(s[3] ?? ""),
        answer: s[1] === "V",
        imageSrc: null,
        figure: s[4] ?? block.figure,
      });
      continue;
    }
    throw new Error(`Unrecognised line ${i + 1}: ${line.slice(0, 80)}`);
  }
  return statements;
}
