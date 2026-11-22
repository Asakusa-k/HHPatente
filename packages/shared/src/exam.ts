import { z } from "zod";

/**
 * Licence categories H&H Patente prepares learners for.
 * Patente A takes the same theory exam as B, so it is covered by `B`.
 * CQC (Carta di Qualificazione del Conducente) has a goods and a passengers sector.
 */
export const LICENCE_CATEGORIES = ["AM", "B", "C", "D", "CQC_MERCI", "CQC_PERSONE"] as const;

export const licenceCategorySchema = z.enum(LICENCE_CATEGORIES);

export type LicenceCategory = z.infer<typeof licenceCategorySchema>;

/**
 * Licences learners can pick in the website, dashboard and app. AM and D are not offered for
 * now; their content stays in the database so they can come back by adding them here.
 */
export const OFFERED_LICENCES = [
  "B",
  "C",
  "CQC_MERCI",
  "CQC_PERSONE",
] as const satisfies readonly LicenceCategory[];

export function isOfferedLicence(licence: LicenceCategory): boolean {
  return (OFFERED_LICENCES as readonly LicenceCategory[]).includes(licence);
}

export interface ExamRules {
  questionCount: number;
  durationMinutes: number;
  /** Highest number of wrong answers that still passes. */
  maxErrors: number;
}

/**
 * Format of the computer-based true/false (vero/falso) theory exam at the Motorizzazione,
 * as of 2026. CQC is the single combined exam in force since November 2019:
 * 40 common + 30 sector-specific questions.
 */
export const EXAM_RULES = {
  AM: { questionCount: 30, durationMinutes: 25, maxErrors: 3 },
  B: { questionCount: 30, durationMinutes: 20, maxErrors: 3 },
  C: { questionCount: 40, durationMinutes: 40, maxErrors: 4 },
  D: { questionCount: 40, durationMinutes: 40, maxErrors: 4 },
  CQC_MERCI: { questionCount: 70, durationMinutes: 90, maxErrors: 7 },
  CQC_PERSONE: { questionCount: 70, durationMinutes: 90, maxErrors: 7 },
} as const satisfies Record<LicenceCategory, ExamRules>;

export function isExamPassed(category: LicenceCategory, errorCount: number): boolean {
  return errorCount <= EXAM_RULES[category].maxErrors;
}

/**
 * How many exam questions each chapter contributes, by chapter position in the syllabus.
 * B: from the Ministry's "scheda di sintesi" (MIT circular 19281/2024), sums to 30.
 * Licences without an official table get a proportional draw (see the API's exam generator).
 */
export const EXAM_CHAPTER_QUOTAS: Partial<Record<LicenceCategory, readonly number[]>> = {
  B: [1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1],
};
