import { LOCALE_NATIVE_NAMES, LOCALES, OFFERED_LICENCES } from "@hhpatente/shared";
import { PageHeader } from "~/components/page-header";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/settings";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Impostazioni" }];
}

export default function Settings() {
  const { t, it, showSubtitle } = useI18n();
  const { locale, licence, setLocale, setLicence } = usePrefs();
  return (
    <>
      <PageHeader title={it.tiles.settings} subtitle={showSubtitle ? t.tiles.settings : null} />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Group title={t.chooseLanguage}>
          {LOCALES.map((l) => (
            <Option key={l} selected={l === locale} onClick={() => setLocale(l)}>
              {LOCALE_NATIVE_NAMES[l]}
            </Option>
          ))}
        </Group>
        <Group title={t.chooseLicence}>
          {OFFERED_LICENCES.map((c) => (
            <Option key={c} selected={c === licence} onClick={() => setLicence(c)}>
              {t.licences[c]}
            </Option>
          ))}
        </Group>
      </div>
    </>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-bold text-slate-500">{title}</h2>
      <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-sm">
        {children}
      </div>
    </section>
  );
}

function Option({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex w-full items-center justify-between px-5 py-3.5 text-start hover:bg-slate-50 ${selected ? "font-bold text-navy" : ""}`}
    >
      {children}
      {selected && <span className="text-brand-green">✔</span>}
    </button>
  );
}
