import { AppLinks } from "~/components/app-links";
import { SimplePage } from "~/components/simple-page";
import { apiFetch } from "~/lib/api";
import { pageMeta } from "~/lib/meta";
import { localeFromParam } from "~/lib/site";
import { useSite } from "~/lib/use-site";
import { WEB_MESSAGES } from "~/lib/web-messages";
import type { Route } from "./+types/app-page";

export async function loader() {
  const stats = await apiFetch<{ questions: number }>("/v1/stats").catch(() => ({ questions: 0 }));
  return { questions: stats.questions };
}

export function meta({ params, location }: Route.MetaArgs) {
  const locale = localeFromParam(params.lang) ?? "en";
  const page = WEB_MESSAGES[locale].appPage;
  return pageMeta({
    title: `${page.title} — H&H Patente`,
    description: page.subtitle,
    pathname: location.pathname,
    locale,
  });
}

export default function AppPage({ loaderData }: Route.ComponentProps) {
  const { w, format } = useSite();
  return (
    <SimplePage title={w.appPage.title} text={w.appPage.subtitle}>
      <AppLinks />
      <h2 className="mt-12 mb-5 text-2xl font-extrabold text-navy">{w.featuresTitle}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {w.features.map((f) => (
          <div key={f.title} className="rounded-3xl bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-navy">{f.title}</h3>
            <p className="mt-1 text-slate-600">
              {format(f.text, { count: loaderData.questions.toLocaleString() })}
            </p>
          </div>
        ))}
      </div>
    </SimplePage>
  );
}
