import { ComingSoon, SimplePage } from "~/components/simple-page";
import { pageMeta } from "~/lib/meta";
import { localeFromParam } from "~/lib/site";
import { useSite } from "~/lib/use-site";
import { WEB_MESSAGES } from "~/lib/web-messages";
import type { Route } from "./+types/italian-a2";

export function meta({ params, location }: Route.MetaArgs) {
  const locale = localeFromParam(params.lang) ?? "en";
  const page = WEB_MESSAGES[locale].italianA2;
  return pageMeta({
    title: `${page.title} — H&H Patente`,
    description: page.text,
    pathname: location.pathname,
    locale,
  });
}

/** The A2 Italian test for the long-term EU residence permit, and our course for it. */
export default function ItalianA2() {
  const { w, href } = useSite();
  const a2 = w.italianA2;
  const card = "rounded-3xl bg-white p-6 shadow-sm";
  const heading = "text-xl font-bold text-navy";
  return (
    <SimplePage title={a2.title} text={a2.text}>
      <div className="grid gap-4">
        <div className={card}>
          <h2 className={heading}>{a2.whoTitle}</h2>
          <p className="mt-2 text-slate-700">{a2.who}</p>
        </div>
        <div className={card}>
          <h2 className={heading}>{a2.testTitle}</h2>
          <ol className="mt-3 grid gap-2 sm:grid-cols-3">
            {a2.testParts.map((part, i) => (
              <li key={part} className="rounded-2xl bg-slate-50 p-4 text-slate-700">
                <span className="mb-1 block text-2xl font-extrabold text-brand-green">{i + 1}</span>
                {part}
              </li>
            ))}
          </ol>
          <p className="mt-4 text-slate-700">{a2.passMark}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className={card}>
            <h2 className={heading}>{a2.exemptTitle}</h2>
            <p className="mt-2 text-slate-700">{a2.exempt}</p>
          </div>
          <div className={card}>
            <h2 className={heading}>{a2.bookTitle}</h2>
            <p className="mt-2 text-slate-700">{a2.book}</p>
          </div>
        </div>
        <div className={card}>
          <h2 className={heading}>{a2.courseTitle}</h2>
          <p className="mt-2 text-slate-700">{a2.courseText}</p>
        </div>
        <ComingSoon label={w.comingSoon} contact={w.nav.contact} href={href("/contact")} />
      </div>
    </SimplePage>
  );
}
