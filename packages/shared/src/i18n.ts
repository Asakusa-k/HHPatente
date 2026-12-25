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

/**
 * Each language's name in every UI language, e.g. to say which language a video is spoken in:
 * LANGUAGE_NAMES[uiLocale][spokenLocale].
 */
export const LANGUAGE_NAMES: Record<Locale, Record<Locale, string>> = {
  it: { it: "italiano", en: "inglese", pa: "punjabi", ur: "urdu", hi: "hindi", ps: "pashto" },
  en: { it: "Italian", en: "English", pa: "Punjabi", ur: "Urdu", hi: "Hindi", ps: "Pashto" },
  pa: { it: "Italian", en: "English", pa: "Punjabi", ur: "Urdu", hi: "Hindi", ps: "Pashto" },
  ur: { it: "اطالوی", en: "انگریزی", pa: "پنجابی", ur: "اردو", hi: "ہندی", ps: "پشتو" },
  hi: { it: "इतालवी", en: "अंग्रेज़ी", pa: "पंजाबी", ur: "उर्दू", hi: "हिन्दी", ps: "पश्तो" },
  ps: { it: "ایټالوي", en: "انګلیسي", pa: "پنجابي", ur: "اردو", hi: "هندي", ps: "پښتو" },
};

const RTL_LOCALES: ReadonlySet<Locale> = new Set(["ur", "ps"]);

/** Urdu and Pashto are written right to left; layouts must mirror for them. */
export function isRtl(locale: Locale): boolean {
  return RTL_LOCALES.has(locale);
}

/**
 * Marks text as left-to-right inside any sentence (Unicode isolates), so numbers such as a page
 * range "12–15" keep their order in Urdu and Pashto instead of being shown as "15–12".
 */
export function ltr(text: string): string {
  return `⁦${text}⁩`;
}
