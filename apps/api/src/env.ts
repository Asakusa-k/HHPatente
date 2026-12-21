import { z } from "zod";

const commaList = z
  .string()
  .default("")
  .transform((value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  );

/** Empty strings from .env files count as "not set". */
const optional = z
  .string()
  .optional()
  .transform((value) => value || undefined);

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
  /** Browser origins allowed to call the API (web, dashboard, Expo web). */
  CORS_ORIGINS: commaList,

  DATABASE_URL: z.url(),
  /** Folder for question images and other media, served at /media. */
  MEDIA_DIR: z.string().default("storage/media"),
  /**
   * Folder of the lesson videos (HLS), one sub-folder per video with an index.m3u8, e.g.
   * storage/videos/b/01/it/index.m3u8. Served at /videos/<signed token>/ (docs/lecture-videos.md).
   */
  VIDEO_DIR: z.string().default("storage/videos"),
  /** How long a signed video link works. */
  VIDEO_LINK_HOURS: z.coerce.number().positive().default(4),
  /** Key for signing video links; defaults to BETTER_AUTH_SECRET. At least 32 characters. */
  VIDEO_SIGNING_SECRET: z
    .string()
    .min(32)
    .optional()
    .or(z.literal("").transform(() => undefined)),

  /** At least 32 characters. Generate with: openssl rand -base64 32 */
  BETTER_AUTH_SECRET: z.string().min(32),
  /** Public base URL of this API, e.g. https://api.example.com */
  BETTER_AUTH_URL: z.url(),

  GOOGLE_CLIENT_ID: optional,
  GOOGLE_CLIENT_SECRET: optional,

  /** Apple Services ID (web sign-in). */
  APPLE_CLIENT_ID: optional,
  APPLE_TEAM_ID: optional,
  APPLE_KEY_ID: optional,
  /** Contents of the .p8 key; literal "\n" sequences are turned into newlines. */
  APPLE_PRIVATE_KEY: optional,
  /** iOS bundle identifier, needed for native Sign in with Apple. */
  APPLE_APP_BUNDLE_IDENTIFIER: optional,

  /**
   * Authorization header value RevenueCat sends with webhooks (RevenueCat dashboard >
   * Integrations > Webhooks). Purchases are not recorded until it is set.
   */
  REVENUECAT_WEBHOOK_AUTH: optional,
});

export type Env = z.infer<typeof envSchema>;

export const env: Env = envSchema.parse(process.env);
