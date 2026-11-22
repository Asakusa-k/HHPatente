const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

/** Fetch JSON from the H&H Patente API (runs on the server during SSR, and in the browser). */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${await res.text()}`);
  }
  return res.json() as Promise<T>;
}
