import { expoClient } from "@better-auth/expo/client";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";
import { API_URL } from "./config";

/** Better Auth client; the session cookie is kept in the device's secure storage. */
export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [
    expoClient({ scheme: "hhpatente", storagePrefix: "hhpatente", storage: SecureStore }),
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
  return { user: session.data?.user ?? null, loading: session.isPending };
}
