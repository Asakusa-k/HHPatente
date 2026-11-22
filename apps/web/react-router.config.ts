import { LOCALES, OFFERED_LICENCES } from "@hhpatente/shared";
import type { Config } from "@react-router/dev/config";
import { LICENCE_SLUGS } from "./app/lib/site";

/** Every page of the site, in every language. */
const PAGES = [
  "",
  ...OFFERED_LICENCES.map((c) => `/patente/${LICENCE_SLUGS[c]}`),
  "/app",
  "/prices",
  "/books",
  "/italian-a2",
  "/contact",
  "/404",
];

export default {
  // Static site: every page is rendered to HTML at build time (good for search engines) and
  // served as plain files by Hostinger. Loaders run during `pnpm build`, against VITE_API_URL.
  ssr: false,
  prerender: ["/", ...LOCALES.flatMap((l) => PAGES.map((p) => `/${l}${p}`))],
} satisfies Config;
