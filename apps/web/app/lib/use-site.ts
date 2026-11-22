import { format, MESSAGES } from "@hhpatente/shared";
import { useParams } from "react-router";
import { localeFromParam } from "./site";
import { WEB_MESSAGES } from "./web-messages";

/** Locale from the URL plus the website copy (w), app strings (t) and Italian strings (it). */
export function useSite() {
  const locale = localeFromParam(useParams().lang) ?? "en";
  return {
    locale,
    w: WEB_MESSAGES[locale],
    t: MESSAGES[locale],
    it: MESSAGES.it,
    format,
    href: (path: string) => `/${locale}${path === "/" ? "" : path}`,
  };
}
