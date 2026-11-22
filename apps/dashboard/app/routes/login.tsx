import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { authClient, useAuth } from "~/lib/auth";
import { useI18n } from "~/lib/i18n";
import { usePrefs } from "~/lib/prefs";
import type { Route } from "./+types/login";

export function meta(_: Route.MetaArgs) {
  return [{ title: "H&H Patente — Login" }];
}

export default function Login() {
  const { t } = useI18n();
  const { locale } = usePrefs();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) return <Navigate to="/" replace />;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const result =
      mode === "signUp"
        ? await authClient.signUp.email({ name, email, password, preferredLocale: locale })
        : await authClient.signIn.email({ email, password });
    setBusy(false);
    if (result.error) setError(t.authError);
    else navigate("/");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy to-navy-light p-6">
      <form
        onSubmit={submit}
        className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-8 shadow-xl"
      >
        <img src="/logo.svg" alt="H&H Patente" className="mx-auto h-28" />
        <h1 className="text-center text-xl font-bold text-navy">
          {mode === "signIn" ? t.signIn : t.signUp}
        </h1>
        {mode === "signUp" && (
          <Field label={t.name} value={name} onChange={setName} autoComplete="name" />
        )}
        <Field
          label={t.email}
          value={email}
          onChange={setEmail}
          type="email"
          autoComplete="email"
        />
        <PasswordField
          label={t.password}
          value={password}
          onChange={setPassword}
          autoComplete={mode === "signUp" ? "new-password" : "current-password"}
          showLabel={t.showPassword}
          hideLabel={t.hidePassword}
        />
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-navy py-3 font-bold text-white disabled:opacity-50"
        >
          {mode === "signIn" ? t.signIn : t.signUp}
        </button>
        <button
          type="button"
          onClick={() => setMode(mode === "signIn" ? "signUp" : "signIn")}
          className="w-full text-sm font-semibold text-navy-light"
        >
          {mode === "signIn" ? t.switchToSignUp : t.switchToSignIn}
        </button>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-slate-500">{label}</span>
      <input
        required
        type={type}
        value={value}
        autoComplete={autoComplete}
        minLength={type === "password" ? 8 : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 outline-none focus:border-navy"
      />
    </label>
  );
}

/** Password input with an eye button that shows or hides what was typed. */
function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  showLabel,
  hideLabel,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
  showLabel: string;
  hideLabel: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-slate-500">{label}</span>
      <span className="relative block">
        <input
          required
          type={visible ? "text" : "password"}
          value={value}
          autoComplete={autoComplete}
          minLength={8}
          dir="ltr"
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 ps-3 pe-11 outline-none focus:border-navy"
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          title={visible ? hideLabel : showLabel}
          className="absolute inset-y-0 end-0 flex w-11 items-center justify-center rounded-e-xl text-slate-500 hover:text-navy"
        >
          <EyeIcon crossed={visible} />
        </button>
      </span>
    </label>
  );
}

function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {crossed ? <path d="M3 3l18 18" /> : null}
    </svg>
  );
}
