import { useI18n } from "~/lib/i18n";

export function StateView({ error, onRetry }: { error?: unknown; onRetry?: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-slate-500">
      {error ? (
        <>
          <p>{t.error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-xl bg-navy px-5 py-2.5 font-semibold text-white"
            >
              {t.retry}
            </button>
          )}
        </>
      ) : (
        <p>{t.loading}</p>
      )}
    </div>
  );
}

export function Message({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl bg-white px-6 py-14 text-center shadow-sm">
      <p className="max-w-md text-lg text-slate-700">{text}</p>
      {children}
    </div>
  );
}
