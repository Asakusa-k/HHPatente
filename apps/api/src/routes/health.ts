import type { HealthResponse } from "@hhpatente/shared";
import { Router } from "express";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  const body: HealthResponse = { status: "ok", uptimeSeconds: Math.round(process.uptime()) };
  res.json(body);
});
