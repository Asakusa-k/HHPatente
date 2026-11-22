import { LOCALE_NATIVE_NAMES, LOCALES } from "@hhpatente/shared";
import { useEffect } from "react";
import { negotiateLocale } from "~/lib/site";

export function meta() {
  return [
    { title: "H&H Patente" },
    // Without JavaScript, fall back to English after a moment.
    { httpEquiv: "refresh", content: "2; url=/en" },
  ];
}

/**
 * "/" on the static site: sends visitors to their browser's language. The links are there for
 * visitors without JavaScript and for search engines.
 */
export default function LanguageRedirect() {
  useEffect(() => {
    const locale = negotiateLocale(navigator.languages?.join(",") || navigator.language);
    window.location.replace(`/${locale}`);
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
      <img src="/logo.svg" alt="H&H Patente" className="w-48" />
      <ul className="flex flex-wrap justify-center gap-3">
        {LOCALES.map((l) => (
          <li key={l}>
            <a
              href={`/${l}`}
              hrefLang={l}
              className="rounded-full bg-white px-4 py-2 font-semibold text-navy shadow-sm"
            >
              {LOCALE_NATIVE_NAMES[l]}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
