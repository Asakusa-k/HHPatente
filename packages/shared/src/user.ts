import { z } from "zod";
import { localeSchema } from "./i18n";

export const USER_ROLES = ["student", "admin"] as const;

export const userRoleSchema = z.enum(USER_ROLES);

export type UserRole = z.infer<typeof userRoleSchema>;

/** Response of GET /v1/me. */
export const meSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  image: z.string().nullable(),
  role: userRoleSchema,
  preferredLocale: localeSchema,
});

export type Me = z.infer<typeof meSchema>;
