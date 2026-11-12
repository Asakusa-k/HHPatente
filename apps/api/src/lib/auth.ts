import { expo } from "@better-auth/expo";
import { DEFAULT_LOCALE, LOCALES, USER_ROLES } from "@hhpatente/shared";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { importPKCS8, SignJWT } from "jose";
import type { Db } from "../db/client";
import * as schema from "../db/schema";
import type { Env } from "../env";

/** Deep-link scheme of the mobile app (apps/mobile/app.json). */
const APP_SCHEME = "hhpatente://";

export interface AppleConfig {
  clientId: string;
  teamId: string;
  keyId: string;
  privateKey: string;
  bundleId: string | undefined;
}

/** Apple sign-in is enabled only when all of its credentials are set. */
export function appleConfig(env: Env): AppleConfig | null {
  const { APPLE_CLIENT_ID, APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY } = env;
  if (!APPLE_CLIENT_ID || !APPLE_TEAM_ID || !APPLE_KEY_ID || !APPLE_PRIVATE_KEY) return null;
  return {
    clientId: APPLE_CLIENT_ID,
    teamId: APPLE_TEAM_ID,
    keyId: APPLE_KEY_ID,
    privateKey: APPLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    bundleId: env.APPLE_APP_BUNDLE_IDENTIFIER,
  };
}

/**
 * Apple wants the client secret as a JWT signed with the .p8 key, valid for at most 6 months.
 * It is created when the API starts, so the API must restart at least every 180 days.
 */
export async function appleClientSecret(apple: AppleConfig): Promise<string> {
  const key = await importPKCS8(apple.privateKey, "ES256");
  return new SignJWT({})
    .setProtectedHeader({ alg: "ES256", kid: apple.keyId })
    .setIssuer(apple.teamId)
    .setSubject(apple.clientId)
    .setAudience("https://appleid.apple.com")
    .setIssuedAt()
    .setExpirationTime("180d")
    .sign(key);
}

export function createAuth(db: Db, env: Env) {
  const googleEnabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  const apple = appleConfig(env);
  const appleEnabled = apple !== null;

  return betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, { provider: "pg", schema, usePlural: true }),
    trustedOrigins: [
      ...env.CORS_ORIGINS,
      APP_SCHEME,
      ...(appleEnabled ? ["https://appleid.apple.com"] : []),
      // Expo Go deep links while developing.
      ...(env.NODE_ENV === "development" ? ["exp://"] : []),
    ],
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    socialProviders: {
      google: {
        enabled: googleEnabled,
        clientId: env.GOOGLE_CLIENT_ID ?? "",
        clientSecret: env.GOOGLE_CLIENT_SECRET ?? "",
      },
      apple: apple
        ? async () => ({
            clientId: apple.clientId,
            clientSecret: await appleClientSecret(apple),
            appBundleIdentifier: apple.bundleId,
          })
        : { enabled: false, clientId: "", clientSecret: "" },
    },
    user: {
      additionalFields: {
        role: {
          type: [...USER_ROLES],
          required: false,
          defaultValue: "student",
          input: false,
        },
        preferredLocale: {
          type: [...LOCALES],
          required: false,
          defaultValue: DEFAULT_LOCALE,
        },
      },
    },
    plugins: [expo()],
  });
}

export type Auth = ReturnType<typeof createAuth>;
