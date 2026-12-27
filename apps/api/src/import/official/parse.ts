/**
 * Parser for the Ministry's question lists ("listati quiz") published on the Portale
 * dell'Automobilista, after conversion with `pdftohtml -xml`. Each page holds rows of
 *   number | statement text (may wrap) | VERO/FALSO | image
 * grouped under bold headings "Quesito n° 4328 - <topic>".
 */

export interface OfficialStatement {
  /** Ministry statement number, e.g. "21810". */
  number: string;
  /** "Quesito" group number, e.g. "4328". */
  quesito: string;
  topic: string;
  text: string;
  answer: boolean;
  /** Image file name produced by pdftohtml, if the statement has one. */
  imageSrc: string | null;
  /** Ministry figure number, in lists that reference figures instead of embedding them. */
  figure?: string | null;
}

interface XmlText {
  top: number;
  left: number;
  width: number;
  bold: boolean;
  content: string;
}

interface XmlImage {
  top: number;
  left: number;
  width: number;
  src: string;
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

function decode(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&(\w+);/g, (match, name) => ENTITIES[name] ?? match);
}

/** Tidy text from the PDFs: the source uses "¿" for a typographic apostrophe. */
export function cleanText(text: string): string {
  return text
    .replace(/¿/g, "’")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:])/g, "$1")
    .trim();
}

const HEADING = /^Quesito n°\s*(\d+)\s*-\s*(.*)$/;
const STATEMENT_NUMBER = /^\d{3,6}$/;
const ANSWER = /^(VERO|FALSO)$/;
/**
 * When a line of text runs right up to the answer column, pdftohtml merges both into one element:
 * "... dei conducenti di autobus VERO".
 */
const TEXT_WITH_ANSWER = /^(.*\S)\s+(VERO|FALSO)$/;
/** Left edge of the "Risposta Corretta" column. */
const ANSWER_COLUMN_LEFT = 533;
const COLUMN_HEADERS = new Set([
  "Numero",
  "domanda",
  "Testo domanda",
  "Risposta Corretta",
  "Immagine",
]);
/** Images left of this x are page decorations (the Ministry logo). */
const IMAGE_COLUMN_MIN_LEFT = 600;
/** Max vertical distance between a statement row and its image. */
const IMAGE_ROW_TOLERANCE = 12;

function parsePage(pageXml: string): { texts: XmlText[]; images: XmlImage[] } {
  const texts: XmlText[] = [];
  for (const m of pageXml.matchAll(
    /<text top="(\d+)" left="(\d+)" width="(\d+)"[^>]*>(.*?)<\/text>/g,
  )) {
    const content = cleanText(decode(m[4] ?? ""));
    if (!content) continue;
    texts.push({
      top: Number(m[1]),
      left: Number(m[2]),
      width: Number(m[3]),
      bold: (m[4] ?? "").includes("<b>"),
      content,
    });
  }
  const images: XmlImage[] = [];
  for (const m of pageXml.matchAll(
    /<image top="(\d+)" left="(\d+)" width="(\d+)" height="\d+" src="([^"]+)"\/>/g,
  )) {
    images.push({ top: Number(m[1]), left: Number(m[2]), width: Number(m[3]), src: m[4] ?? "" });
  }
  texts.sort((a, b) => a.top - b.top || a.left - b.left);
  return { texts, images };
}

export function parseListatoXml(xml: string): OfficialStatement[] {
  const statements: OfficialStatement[] = [];
  let quesito = "";
  let topic = "";
  let inHeading = false;
  const answered = new Set<OfficialStatement>();

  for (const pageMatch of xml.matchAll(/<page [^>]*>([\s\S]*?)<\/page>/g)) {
    const { texts, images } = parsePage(pageMatch[1] ?? "");
    const pageRows: { top: number; statement: OfficialStatement }[] = [];
    let current: OfficialStatement | null = null;

    for (const t of texts) {
      const heading = t.bold ? HEADING.exec(t.content) : null;
      if (heading) {
        quesito = heading[1] ?? "";
        topic = heading[2] ?? "";
        inHeading = true;
        current = null;
        continue;
      }
      if (COLUMN_HEADERS.has(t.content) || t.content.startsWith("Ministero delle Infrastrutture")) {
        inHeading = false;
        continue;
      }
      if (inHeading && t.bold) {
        // Long topics wrap onto further bold lines.
        topic = cleanText(`${topic} ${t.content}`);
        continue;
      }
      if (STATEMENT_NUMBER.test(t.content) && t.left < 100) {
        current = { number: t.content, quesito, topic, text: "", answer: false, imageSrc: null };
        statements.push(current);
        pageRows.push({ top: t.top, statement: current });
        continue;
      }
      if (!current) continue;
      if (ANSWER.test(t.content)) {
        current.answer = t.content === "VERO";
        answered.add(current);
        continue;
      }
      const merged =
        t.left + t.width > ANSWER_COLUMN_LEFT ? TEXT_WITH_ANSWER.exec(t.content) : null;
      if (merged) {
        current.answer = merged[2] === "VERO";
        answered.add(current);
      }
      current.text = cleanText(`${current.text} ${merged?.[1] ?? t.content}`);
    }

    for (const image of images) {
      if (image.left < IMAGE_COLUMN_MIN_LEFT) continue;
      let best: { distance: number; statement: OfficialStatement } | null = null;
      for (const row of pageRows) {
        const distance = Math.abs(row.top - image.top);
        if (distance <= IMAGE_ROW_TOLERANCE && (!best || distance < best.distance)) {
          best = { distance, statement: row.statement };
        }
      }
      if (best) best.statement.imageSrc = image.src;
    }
  }

  // Never guess: a wrong answer teaches learners the wrong thing.
  const unanswered = statements.filter((s) => !answered.has(s));
  if (unanswered.length > 0) {
    throw new Error(`No VERO/FALSO found for: ${unanswered.map((s) => s.number).join(", ")}`);
  }

  // Topic headings are cleaned once more after wrapping (e.g. trailing " -").
  for (const s of statements) s.topic = s.topic.replace(/\s*-\s*$/, "");
  return statements;
}

/** Topics (or any grouping of them) in official order: by the lowest "Quesito" number using them. */
export function topicsInOrder(
  statements: OfficialStatement[],
  keyOf: (topic: string) => string = (topic) => topic,
): string[] {
  const firstQuesito = new Map<string, number>();
  for (const s of statements) {
    const key = keyOf(s.topic);
    const q = Number(s.quesito);
    const prev = firstQuesito.get(key);
    if (prev === undefined || q < prev) firstQuesito.set(key, q);
  }
  return [...firstQuesito.entries()].sort((a, b) => a[1] - b[1]).map(([key]) => key);
}
