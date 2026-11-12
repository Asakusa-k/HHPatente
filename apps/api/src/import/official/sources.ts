import type { LicenceCategory } from "@hhpatente/shared";

const PORTAL = "https://www.ilportaledellautomobilista.it/documents/56611/85457073";

export interface ChapterPlacement {
  licence: LicenceCategory;
  /** Chapter number within that licence's syllabus. */
  position: number;
}

export interface OfficialSource {
  key: string;
  /** Official file: a PDF from the Portale dell'Automobilista, or the MIT plain-text list. */
  url: string;
  format: "pdf" | "txt";
  /**
   * Inactive sources are imported (chapters and questions stored) but placed in no licence's
   * syllabus, so learners don't see them. Two active sources must not cover the same licence.
   */
  active: boolean;
  /** For lists that cite figure numbers without images: source whose embedded images to reuse. */
  figuresFrom?: string;
  /** Groups topic headings into chapters. Defaults to one chapter per topic. */
  chapterOf?: (topic: string) => string;
  /** Italian chapter title for the n-th chapter (1-based, official order). */
  chapterTitle: (chapter: string, index: number) => string;
  /**
   * Licences that use the n-th chapter, and its number in each syllabus. When omitted, derived
   * from `statementLicences`: each licence gets the chapters it has statements in, in order.
   */
  placements?: (index: number) => ChapterPlacement[];
  /** Licences a statement applies to, from its topic heading. Stored per question. */
  statementLicences?: (topic: string) => LicenceCategory[];
}

/**
 * Topics in the Superiori (C/D) list end with category codes, e.g. "(1 3)" or "(5 6)".
 * Codes 1–4 are the goods-vehicle (C) family, 5–7 the bus (D) family: verified against the
 * statements themselves (e.g. every "(6 7)" statement is about buses, every "(3 4)" about cargo).
 * Topics without codes apply to both.
 */
const SUPERIORI_CODES = /\s*\(([\d ]+)\)\s*$/;

export function superioriLicences(topic: string): LicenceCategory[] {
  const codes = SUPERIORI_CODES.exec(topic)?.[1]?.trim().split(/\s+/).map(Number);
  if (!codes) return ["C", "D"];
  const licences: LicenceCategory[] = [];
  if (codes.some((c) => c >= 1 && c <= 4)) licences.push("C");
  if (codes.some((c) => c >= 5 && c <= 7)) licences.push("D");
  return licences;
}

/** CQC summary table (Tabella di sintesi del nuovo listato CQC): objectives per chapter. */
const CQC_OBJECTIVES: Record<number, string> = {
  1: "Obiettivo 1.1",
  2: "Obiettivo 1.2",
  3: "Obiettivo 1.3",
  4: "Obiettivi 1.3 bis e 3.5",
  5: "Obiettivo 3.1",
  6: "Obiettivo 2.1",
  7: "Obiettivo 3.2",
  8: "Obiettivo 3.6 e fondamenti di logistica sostenibile",
  9: "Obiettivo 3.3",
  10: "Obiettivo 3.4",
  11: "Obiettivo 1.4",
  12: "Obiettivo 2.2",
  13: "Obiettivo 3.7 e prospettive di sviluppo del settore nell’ottica della transizione ecologica",
  14: "Obiettivo 1.5",
  15: "Obiettivi 1.6 e 2.3",
  16: "Obiettivo 3.8",
};

/**
 * New A/B list (MIT circular 19281 of 5 July 2024, "scheda di sintesi"): official chapter titles
 * and how many of the 30 exam questions are drawn from each chapter.
 */
export const AB_2024_CHAPTERS: { title: string; examQuestions: number }[] = [
  {
    title:
      "Definizioni stradali e di traffico; definizioni e classificazione dei veicoli; doveri del conducente nell’uso della strada - convivenza civile ed uso responsabile della strada; riguardo verso gli utenti deboli della strada (anziani, diversamente abili...)",
    examQuestions: 1,
  },
  { title: "Segnali di pericolo", examQuestions: 1 },
  { title: "Segnali di divieto", examQuestions: 1 },
  { title: "Segnali di obbligo", examQuestions: 1 },
  { title: "Segnali di precedenza", examQuestions: 2 },
  { title: "Segnaletica orizzontale; segni sugli ostacoli", examQuestions: 1 },
  { title: "Segnalazioni semaforiche; segnalazioni degli agenti del traffico", examQuestions: 1 },
  { title: "Segnali di indicazione", examQuestions: 1 },
  { title: "Segnali complementari; segnali temporanei e di cantiere", examQuestions: 1 },
  { title: "Pannelli integrativi dei segnali", examQuestions: 1 },
  {
    title:
      "Limiti di velocità; pericolo e intralcio alla circolazione; comportamenti ai passaggi a livello",
    examQuestions: 1,
  },
  { title: "Distanza di sicurezza", examQuestions: 2 },
  {
    title:
      "Norme sulla circolazione dei veicoli; posizione dei veicoli sulla carreggiata; cambio di direzione di corsia (svolta); comportamento in presenza di funerali, cortei, convogli militari; comportamento agli incroci; norme sulla precedenza; obblighi verso...",
    examQuestions: 2,
  },
  { title: "Esempi di precedenza (ordine di precedenza agli incroci)", examQuestions: 1 },
  { title: "Norme sul sorpasso", examQuestions: 1 },
  { title: "Fermata, sosta, arresto e partenza", examQuestions: 1 },
  {
    title:
      "Ingombro della carreggiata; segnalazione di veicolo fermo; norme sulla circolazione in autostrada e strade extraurbane principali; trasporto di persone; carico dei veicoli; pannelli sui veicoli; traino dei veicoli e dei veicoli in avaria",
    examQuestions: 2,
  },
  { title: "Uso delle luci; uso dei dispositivi acustici; spie e simboli", examQuestions: 1 },
  {
    title:
      "Dispositivi di equipaggiamento: funzione ed uso; cinture di sicurezza e sistemi di ritenuta per bambini; casco protettivo; abbigliamento di sicurezza",
    examQuestions: 1,
  },
  {
    title:
      "Patenti di guida; documenti di circolazione del veicolo; obbligo verso funzionari ed agenti; sistema sanzionatorio; uso di lenti e di altri apparecchi",
    examQuestions: 1,
  },
  {
    title:
      "Comportamenti per prevenire incidenti stradali; comportamento in caso di incidente stradale; peculiarità della guida di motocicli",
    examQuestions: 1,
  },
  {
    title:
      "Guida in relazione alle qualità e condizioni fisiche e psichiche; alcool, droga e farmaci; primo soccorso",
    examQuestions: 2,
  },
  {
    title:
      "Responsabilità civile, penale, amministrativa; assicurazione R.C.A.; altre forme assicurative legate al veicolo",
    examQuestions: 1,
  },
  {
    title:
      "Limitazione dei consumi; rispetto dell’ambiente; inquinamento: atmosferico, acustico, da cattivo smaltimento dei rifiuti",
    examQuestions: 1,
  },
  {
    title:
      "Elementi costitutivi del veicolo importanti per la sicurezza; manutenzione ed uso; stabilità e tenuta di strada del veicolo; comportamenti e cautele di guida",
    examQuestions: 1,
  },
];

/**
 * The lists published by the Ministry. To switch Patente B to the 2024 list once the Ministry
 * sets its start date: make "b" inactive and "ab2024" active, then run `pnpm content:import`.
 */
export const OFFICIAL_SOURCES: OfficialSource[] = [
  {
    key: "am",
    url: `${PORTAL}/DomandeAM.pdf/112daa18-5efc-441d-8c15-640556a28ef4`,
    format: "pdf",
    active: true,
    chapterTitle: (topic) => topic,
    placements: (index) => [{ licence: "AM", position: index }],
  },
  {
    key: "b",
    url: `${PORTAL}/DomandeB.pdf/a49693dd-5652-4eb9-aedf-d45423467ccd`,
    format: "pdf",
    active: true,
    chapterTitle: (topic) => topic,
    placements: (index) => [{ licence: "B", position: index }],
  },
  {
    key: "cqc",
    url: `${PORTAL}/DomandeCqcNuovoListato.pdf/9bc6d483-6e0b-41f9-8347-91fd345ceeb9`,
    format: "pdf",
    active: true,
    // Topics read "01##tipologia1 CQC - DL 30 LUGLIO 2021"; the chapter number is the prefix.
    chapterTitle: (_topic, index) => `Capitolo ${index} – ${CQC_OBJECTIVES[index] ?? ""}`.trim(),
    // Chapters 1–10: common part (both sectors); 11–13: goods; 14–16: passengers.
    placements: (index) => {
      if (index <= 10) {
        return [
          { licence: "CQC_MERCI", position: index },
          { licence: "CQC_PERSONE", position: index },
        ];
      }
      if (index <= 13) return [{ licence: "CQC_MERCI", position: index }];
      return [{ licence: "CQC_PERSONE", position: index - 3 }];
    },
  },
  {
    key: "superiori",
    url: `${PORTAL}/DomandeSuperiori.pdf/7725566d-e40f-4583-ad74-db4395d103cf`,
    format: "pdf",
    active: true,
    chapterOf: (topic) => topic.replace(SUPERIORI_CODES, ""),
    chapterTitle: (chapter) => chapter,
    statementLicences: superioriLicences,
  },
  {
    // New A/B list, published July 2024; not yet used in exams (start date to be set by decree).
    key: "ab2024",
    url: "https://www.mit.gov.it/nfsmitgov/files/media/normativa/2024-07/LISTATO_definitivo%20%281%29.txt",
    format: "txt",
    active: false,
    figuresFrom: "b",
    chapterTitle: (_chapter, index) => AB_2024_CHAPTERS[index - 1]?.title ?? `Capitolo ${index}`,
    placements: (index) => [{ licence: "B", position: index }],
  },
];
