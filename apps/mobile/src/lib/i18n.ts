import { format, isRtl, MESSAGES, type Messages } from "@hhpatente/shared";
import { usePrefs } from "./prefs";

/** Strings in the learner's language, the Italian strings, and the layout direction. */
export function useI18n(): {
  t: Messages;
  it: Messages;
  rtl: boolean;
  /** True when a translated subtitle adds something (the learner does not use Italian). */
  showSubtitle: boolean;
  format: typeof format;
} {
  const { locale } = usePrefs();
  return {
    t: MESSAGES[locale],
    it: MESSAGES.it,
    rtl: isRtl(locale),
    showSubtitle: locale !== "it",
    format,
  };
}
