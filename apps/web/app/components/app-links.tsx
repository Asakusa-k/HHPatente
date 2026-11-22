import { SITE } from "~/lib/site";
import { useSite } from "~/lib/use-site";

/**
 * Where to study: the iPhone and Android apps and the web dashboard. They do the same thing
 * with one account. A store button says "coming soon" until its link is configured.
 */
export function AppLinks() {
  const { w } = useSite();
  const platforms = [
    { title: "iPhone", text: w.appPage.phoneText, url: SITE.appStoreUrl, action: "App Store" },
    { title: "Android", text: w.appPage.phoneText, url: SITE.playStoreUrl, action: "Google Play" },
    {
      title: w.appPage.webTitle,
      text: w.appPage.webText,
      url: SITE.dashboardUrl,
      action: w.appPage.openWeb,
    },
  ];

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-3">
        {platforms.map((p) => (
          <div
            key={p.title}
            className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-xl font-bold text-navy">{p.title}</h3>
            <p className="mt-1 flex-1 text-slate-600">{p.text}</p>
            {p.url ? (
              <a
                href={p.url}
                className="mt-5 rounded-xl bg-navy px-5 py-3 text-center font-bold text-white hover:bg-navy-light"
              >
                {p.action}
              </a>
            ) : (
              <span className="mt-5 rounded-xl bg-slate-100 px-5 py-3 text-center font-bold text-slate-500">
                {p.action} · {w.comingSoon}
              </span>
            )}
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-slate-600">{w.appPage.sameAccount}</p>
    </div>
  );
}
