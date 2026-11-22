import {
  type LicenceCategory,
  type Locale,
  localeSchema,
  OFFERED_LICENCES,
} from "@hhpatente/shared";

/**
 * Public site settings. Contact details and store links are empty until H&H provides real
 * ones; pages hide the buttons (or show "coming soon") until then, never invent them.
 * The website is informational: studying happens in the apps and the web dashboard.
 */
export const SITE = {
  dashboardUrl: import.meta.env.VITE_DASHBOARD_URL ?? "http://localhost:5174",
  appStoreUrl: import.meta.env.VITE_APP_STORE_URL as string | undefined,
  playStoreUrl: import.meta.env.VITE_PLAY_STORE_URL as string | undefined,
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined,
  email: import.meta.env.VITE_CONTACT_EMAIL as string | undefined,
};

/** URL slugs for licences: /en/patente/b, /ur/patente/cqc-merci */
export const LICENCE_SLUGS: Record<LicenceCategory, string> = {
  AM: "am",
  B: "b",
  C: "c",
  D: "d",
  CQC_MERCI: "cqc-merci",
  CQC_PERSONE: "cqc-persone",
};

export function licenceFromSlug(slug: string | undefined): LicenceCategory | null {
  return OFFERED_LICENCES.find((c) => LICENCE_SLUGS[c] === slug) ?? null;
}

export function localeFromParam(value: string | undefined): Locale | null {
  const parsed = localeSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

/** Best locale for a visitor from the Accept-Language header (English when nothing matches). */
export function negotiateLocale(acceptLanguage: string | null): Locale {
  for (const part of (acceptLanguage ?? "").split(",")) {
    const code = part.split(";")[0]?.trim().slice(0, 2).toLowerCase();
    const locale = localeFromParam(code);
    if (locale) return locale;
  }
  return "en";
}

/** The same page in another language: swaps the first path segment. */
export function switchLocalePath(pathname: string, locale: Locale): string {
  const rest = pathname.split("/").slice(2).join("/");
  return `/${locale}${rest ? `/${rest}` : ""}`;
}
