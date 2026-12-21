import { resolve } from "node:path";
import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import type { Db } from "./db/client";
import { env } from "./env";
import type { Auth } from "./lib/auth";
import { verifyVideoToken } from "./lib/lessons";
import { logger } from "./lib/logger";
import { errorHandler, notFound } from "./middleware/error-handler";
import { adminRouter } from "./routes/admin";
import { contentRouter } from "./routes/content";
import { examRouter } from "./routes/exam";
import { healthRouter } from "./routes/health";
import { meRouter } from "./routes/me";
import { progressRouter } from "./routes/progress";
import { revenuecatWebhookRouter } from "./routes/revenuecat-webhook";

export interface AppDeps {
  db: Db;
  auth: Auth;
  /** Overrides REVENUECAT_WEBHOOK_AUTH (tests). */
  revenuecatWebhookAuth?: string;
}

export function createApp({
  db,
  auth,
  revenuecatWebhookAuth = env.REVENUECAT_WEBHOOK_AUTH,
}: AppDeps) {
  const app = express();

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

  // Lesson videos (HLS) behind signed, expiring links: /videos/<token>/index.m3u8 and the
  // quality levels and segments it refers to. See GET /v1/licences/:l/chapters/:id/video.
  const videoDir = resolve(env.VIDEO_DIR);
  const videoSecret = env.VIDEO_SIGNING_SECRET ?? env.BETTER_AUTH_SECRET;
  app.get(
    "/videos/:token/*file",
    helmet.crossOriginResourcePolicy({ policy: "cross-origin" }),
    (req, res) => {
      const key = verifyVideoToken(videoSecret, String(req.params.token));
      if (!key) {
        res.status(403).json({ error: "Video link expired or invalid" });
        return;
      }
      const parts = ([] as string[]).concat(req.params.file ?? []);
      if (parts.length === 0 || parts.some((p) => !/^[\w-][\w.-]*$/.test(p))) {
        res.status(404).json({ error: "Not found" });
        return;
      }
      const file = parts.join("/");
      const playlist = file.endsWith(".m3u8");
      if (playlist) res.type("application/vnd.apple.mpegurl");
      else if (file.endsWith(".ts")) res.type("video/mp2t");
      res.sendFile(
        file,
        {
          root: resolve(videoDir, key),
          dotfiles: "deny",
          // Segments never change; playlists may be replaced when a video is re-uploaded.
          headers: { "Cache-Control": playlist ? "private, no-cache" : "private, max-age=86400" },
        },
        (error) => {
          if (error && !res.headersSent) res.status(404).json({ error: "Not found" });
        },
      );
    },
  );

  app.use("/health", healthRouter);
  app.use("/v1/exam", examRouter);
  app.use("/v1/me", meRouter(db, auth));
  app.use("/v1/webhooks/revenuecat", revenuecatWebhookRouter(db, revenuecatWebhookAuth));
  app.use("/v1", adminRouter(db, auth));
  app.use("/v1", contentRouter(db, auth));
  app.use("/v1", progressRouter(db, auth));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
