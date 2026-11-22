import {
  DEFAULT_LOCALE,
  isOfferedLicence,
  type LicenceCategory,
  type Locale,
  licenceCategorySchema,
  localeSchema,
} from "@hhpatente/shared";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, use, useEffect, useState } from "react";

interface Prefs {
  locale: Locale;
  licence: LicenceCategory;
  /** False until saved preferences have been read from storage. */
  ready: boolean;
  setLocale: (locale: Locale) => void;
  setLicence: (licence: LicenceCategory) => void;
}

const KEY = "hhpatente.prefs";
const PrefsContext = createContext<Prefs | null>(null);

/** The learner's language and licence, remembered on the device. */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);
  const [licence, setLicence] = useState<LicenceCategory>("B");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as { locale?: unknown; licence?: unknown };
        const l = localeSchema.safeParse(saved.locale);
        const c = licenceCategorySchema.safeParse(saved.licence);
        if (l.success) setLocale(l.data);
        if (c.success && isOfferedLicence(c.data)) setLicence(c.data);
      })
      .catch(() => {
        // Unreadable storage: keep the defaults.
      })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify({ locale, licence })).catch(() => {});
  }, [ready, locale, licence]);

  return (
    <PrefsContext value={{ locale, licence, ready, setLocale, setLicence }}>
      {children}
    </PrefsContext>
  );
}

export function usePrefs(): Prefs {
  const prefs = use(PrefsContext);
  if (!prefs) throw new Error("usePrefs must be used inside <PrefsProvider>");
  return prefs;
}
