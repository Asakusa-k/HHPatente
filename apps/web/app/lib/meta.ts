import { LOCALES, type Locale } from "@hhpatente/shared";
import { switchLocalePath } from "./site";

const SITE_URL = import.meta.env.VITE_SITE_URL ?? "http://localhost:5173";

/** Title, description, social tags and hreflang alternates for one page. */
export function pageMeta({
  title,
  description,
  pathname,
  locale,
}: {
  title: string;
  description: string;
  pathname: string;
  locale: Locale;
}) {
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:locale", content: locale },
    { tagName: "link", rel: "canonical", href: `${SITE_URL}${pathname}` },
    ...LOCALES.map((l) => ({
      tagName: "link",
      rel: "alternate",
      hrefLang: l,
      href: `${SITE_URL}${switchLocalePath(pathname, l)}`,
    })),
  ];
}
