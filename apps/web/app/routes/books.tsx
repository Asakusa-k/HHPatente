import { ComingSoon, SimplePage } from "~/components/simple-page";
import { pageMeta } from "~/lib/meta";
import { localeFromParam } from "~/lib/site";
import { useSite } from "~/lib/use-site";
import { WEB_MESSAGES } from "~/lib/web-messages";
import type { Route } from "./+types/books";

export function meta({ params, location }: Route.MetaArgs) {
  const locale = localeFromParam(params.lang) ?? "en";
  const page = WEB_MESSAGES[locale].books;
  return pageMeta({
    title: `${page.title} — H&H Patente`,
    description: page.text,
    pathname: location.pathname,
    locale,
  });
}

export default function Books() {
  const { w, href } = useSite();
  return (
    <SimplePage title={w.books.title} text={w.books.text}>
      <ComingSoon label={w.comingSoon} contact={w.nav.contact} href={href("/contact")} />
    </SimplePage>
  );
}
