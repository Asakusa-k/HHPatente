import { z } from "zod";
import { licenceAccessSchema } from "./access";
import { licenceCategorySchema } from "./exam";
import { localeSchema, TRANSLATION_LOCALES } from "./i18n";
import { userRoleSchema } from "./user";

/**
 * PUT /v1/admin/questions/:id/translations/:locale.
 * For a translation locale: `text` is required. For "it": only `explanation` (the Italian
 * statement itself is the Ministry's wording and is never edited).
 */
export const questionTranslationUpdateSchema = z.object({
  text: z.string().trim().min(1).optional(),
  explanation: z.string().trim().min(1).nullable().optional(),
});

export type QuestionTranslationUpdate = z.infer<typeof questionTranslationUpdateSchema>;

/** PUT /v1/admin/chapters/:id/translations/:locale (not "it": official titles stay as published). */
export const chapterTitleUpdateSchema = z.object({ title: z.string().trim().min(1) });

const perTranslationLocale = z.object(
  Object.fromEntries(TRANSLATION_LOCALES.map((l) => [l, z.number().int()])) as Record<
    (typeof TRANSLATION_LOCALES)[number],
    z.ZodNumber
  >,
);

/** GET /v1/admin/stats */
export const adminStatsSchema = z.object({
  users: z.number().int(),
  sessions: z.number().int(),
  examsTaken: z.number().int(),
  examsPassed: z.number().int(),
  licences: z.array(
    z.object({
      licence: licenceCategorySchema,
      chapters: z.number().int(),
      questions: z.number().int(),
      /** Questions with a translation, per language. */
      translated: perTranslationLocale,
    }),
  ),
});

export type AdminStats = z.infer<typeof adminStatsSchema>;

/** GET /v1/admin/users */
export const adminUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: userRoleSchema,
  preferredLocale: localeSchema,
  createdAt: z.string(),
  answers: z.number().int(),
  correctAnswers: z.number().int(),
  examsTaken: z.number().int(),
  examsPassed: z.number().int(),
  lastActivity: z.string().nullable(),
  /** Licences the learner can open now. `paid` is false when an admin gave all of it. */
  access: z.array(licenceAccessSchema.extend({ paid: z.boolean() })),
  /** Licences the learner could open before but can't now, and when that ended. */
  endedAccess: z.array(z.object({ licence: licenceCategorySchema, endedAt: z.string() })),
});

export type AdminUser = z.infer<typeof adminUserSchema>;
export type AdminUserAccess = AdminUser["access"][number];
