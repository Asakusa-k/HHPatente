import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { API_URL } from "./config";

/** Session cookies are set by the API (same site as the dashboard), so send credentials. */
export const authClient = createAuthClient({
  baseURL: API_URL,
  fetchOptions: { credentials: "include" },
  plugins: [
    inferAdditionalFields({
      user: {
        preferredLocale: { type: "string", required: false },
        role: { type: "string", required: false, input: false },
      },
    }),
  ],
});

export function useAuth() {
  const session = authClient.useSession();
  const user = session.data?.user ?? null;
  return { user, loading: session.isPending, isAdmin: user?.role === "admin" };
}
