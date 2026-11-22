import { z } from "zod";

/**
 * Languages H&H Patente is available in. Exam questions are always shown in Italian ("it");
 * the other locales hold translations and explanations.
 * Codes are ISO 639-1: pa = Punjabi (written in Roman letters, as Pakistani learners type it), ur = Urdu, hi = Hindi, ps = Pashto.
 * New locales go at the end: the order is mirrored by a Postgres enum.
 */
export const LOCALES = ["it", "en", "pa", "ur", "hi", "ps"] as const;

export const localeSchema = z.enum(LOCALES);

export type Locale = z.infer<typeof localeSchema>;

/** Locales that are not Italian, i.e. the ones that carry translations of exam questions. */
export const TRANSLATION_LOCALES = [
  "en",
  "pa",
  "ur",
  "hi",
  "ps",
] as const satisfies readonly Locale[];

export type TranslationLocale = (typeof TRANSLATION_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** Each language's name written in that language, for language pickers. */
export const LOCALE_NATIVE_NAMES: Record<Locale, string> = {
  it: "Italiano",
  en: "English",
  pa: "Punjabi",
  ur: "اردو",
  hi: "हिन्दी",
  ps: "پښتو",
};

const RTL_LOCALES: ReadonlySet<Locale> = new Set(["ur", "ps"]);

/** Urdu and Pashto are written right to left; layouts must mirror for them. */
export function isRtl(locale: Locale): boolean {
  return RTL_LOCALES.has(locale);
}
