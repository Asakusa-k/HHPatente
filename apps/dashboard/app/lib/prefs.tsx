import {
  DEFAULT_LOCALE,
  isOfferedLicence,
  isRtl,
  type LicenceCategory,
  type Locale,
  licenceCategorySchema,
  localeSchema,
} from "@hhpatente/shared";
import { createContext, type ReactNode, use, useEffect, useState } from "react";

interface Prefs {
  locale: Locale;
  licence: LicenceCategory;
  setLocale: (locale: Locale) => void;
  setLicence: (licence: LicenceCategory) => void;
}

const KEY = "hhpatente.prefs";
const PrefsContext = createContext<Prefs | null>(null);

/** A saved licence that is no longer offered (e.g. AM) falls back to B. */
function offeredOr(licence: LicenceCategory): LicenceCategory {
  return isOfferedLicence(licence) ? licence : "B";
}

function load(): { locale: Locale; licence: LicenceCategory } {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, unknown>;
    return {
      locale: localeSchema.catch(DEFAULT_LOCALE).parse(saved.locale),
      licence: offeredOr(licenceCategorySchema.catch("B").parse(saved.licence)),
    };
  } catch {
    return { locale: DEFAULT_LOCALE, licence: "B" };
  }
}

/** Learner's language and licence, remembered in this browser; sets <html lang dir>. */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch {
      // Storage blocked: preferences last for this visit only.
    }
    document.documentElement.lang = prefs.locale;
    document.documentElement.dir = isRtl(prefs.locale) ? "rtl" : "ltr";
  }, [prefs]);

  return (
    <PrefsContext
      value={{
        ...prefs,
        setLocale: (locale) => setPrefs((p) => ({ ...p, locale })),
        setLicence: (licence) => setPrefs((p) => ({ ...p, licence })),
      }}
    >
      {children}
    </PrefsContext>
  );
}

export function usePrefs(): Prefs {
  const prefs = use(PrefsContext);
  if (!prefs) throw new Error("usePrefs must be used inside <PrefsProvider>");
  return prefs;
}
