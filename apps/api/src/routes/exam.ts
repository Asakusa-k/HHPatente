import { EXAM_RULES, licenceCategorySchema } from "@hhpatente/shared";
import { Router } from "express";

export const examRouter = Router();

examRouter.get("/rules", (_req, res) => {
  res.json(EXAM_RULES);
});

examRouter.get("/rules/:category", (req, res) => {
  const category = licenceCategorySchema.parse(req.params.category);
  res.json(EXAM_RULES[category]);
});
