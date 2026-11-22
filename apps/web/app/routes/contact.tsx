import { SimplePage } from "~/components/simple-page";
import { pageMeta } from "~/lib/meta";
import { localeFromParam, SITE } from "~/lib/site";
import { useSite } from "~/lib/use-site";
import { WEB_MESSAGES } from "~/lib/web-messages";
import type { Route } from "./+types/contact";

export function meta({ params, location }: Route.MetaArgs) {
  const locale = localeFromParam(params.lang) ?? "en";
  const page = WEB_MESSAGES[locale].contact;
  return pageMeta({
    title: `${page.title} — H&H Patente`,
    description: page.text,
    pathname: location.pathname,
    locale,
  });
}

/** Buttons appear only once real contact details are configured (VITE_WHATSAPP_NUMBER, VITE_CONTACT_EMAIL). */
export default function Contact() {
  const { w } = useSite();
  const hasDetails = Boolean(SITE.whatsappNumber || SITE.email);
  return (
    <SimplePage title={w.contact.title} text={w.contact.text}>
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-sm">
        {!hasDetails && <p className="text-lg text-slate-600">{w.contact.pending}</p>}
        {SITE.whatsappNumber && (
          <a
            href={`https://wa.me/${SITE.whatsappNumber.replace(/\D/g, "")}`}
            className="rounded-xl bg-brand-green px-6 py-3.5 font-bold text-white"
          >
            {w.contact.whatsapp}
          </a>
        )}
        {SITE.email && (
          <a
            href={`mailto:${SITE.email}`}
            className="rounded-xl bg-navy px-6 py-3.5 font-bold text-white"
          >
            {w.contact.email}
          </a>
        )}
      </div>
    </SimplePage>
  );
}
