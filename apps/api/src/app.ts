import { resolve } from "node:path";
import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import type { Db } from "./db/client";
import { env } from "./env";
import type { Auth } from "./lib/auth";
import { logger } from "./lib/logger";
import { videoLinks } from "./lib/video-links";
import { errorHandler, notFound } from "./middleware/error-handler";
import { adminRouter } from "./routes/admin";
import { contentRouter } from "./routes/content";
import { examRouter } from "./routes/exam";
import { healthRouter } from "./routes/health";
import { meRouter } from "./routes/me";
import { progressRouter } from "./routes/progress";
import { revenuecatWebhookRouter } from "./routes/revenuecat-webhook";
import { videosRouter } from "./routes/videos";

export interface AppDeps {
  db: Db;
  auth: Auth;
  /** Overrides REVENUECAT_WEBHOOK_AUTH (tests). */
  revenuecatWebhookAuth?: string;
  /** Overrides VIDEO_DIR (tests). */
  videoDir?: string;
}

export function createApp({
  db,
  auth,
  revenuecatWebhookAuth = env.REVENUECAT_WEBHOOK_AUTH,
  videoDir = env.VIDEO_DIR,
}: AppDeps) {
  const app = express();
  const links = videoLinks(env.BETTER_AUTH_SECRET, env.BETTER_AUTH_URL);

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGINS, credentials: true }));
  app.use(pinoHttp({ logger }));

  // Better Auth reads the raw request body, so it must be mounted before express.json().
  app.all("/api/auth/*splat", toNodeHandler(auth));

  app.use(express.json({ limit: "1mb" }));

  // Question images. File names are content hashes, so they never change: cache for a year.
  // They are shown by the web apps on other origins, hence the cross-origin resource policy.
  app.use(
    "/media",
    helmet.crossOriginResourcePolicy({ policy: "cross-origin" }),
    express.static(resolve(env.MEDIA_DIR), { immutable: true, maxAge: "365d", index: false }),
  );

  app.use("/health", healthRouter);
  app.use("/v1/exam", examRouter);
  app.use("/v1/me", meRouter(db, auth));
  app.use("/v1/webhooks/revenuecat", revenuecatWebhookRouter(db, revenuecatWebhookAuth));
  app.use("/v1", adminRouter(db, auth));
  app.use("/v1", contentRouter(db, auth, links));
  app.use("/v1", videosRouter(db, auth, links, videoDir));
  app.use("/v1", progressRouter(db, auth));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
