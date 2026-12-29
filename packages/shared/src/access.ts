import { z } from "zod";
import { LICENCE_CATEGORIES, type LicenceCategory, licenceCategorySchema } from "./exam";

/**
 * Paid access. One purchase unlocks everything for one licence (reading, chapter practice, mock
 * exams, mistakes, road signs) for ACCESS_DAYS days. Buying again before it ends adds the days
 * on top. Purchases come from RevenueCat (web via RevenueCat Web Billing, iOS App Store, Google
 * Play), so a purchase on one platform unlocks all of them for the same account.
 */
export const ACCESS_DAYS = 30;

/**
 * Whether learners can buy access themselves (RevenueCat: Stripe, App Store, Google Play). Off:
 * an admin gives access by hand on the dashboard's Users page, so the dashboard and the app hide
 * prices and buy buttons and tell learners to ask the admin. See docs/payments.md.
 */
export const ONLINE_PAYMENTS: boolean = false;

/**
 * List price of one licence pass in euros, shown until RevenueCat answers with the real one.
 * The real price is set in RevenueCat and the stores; keep this in step with it.
 */
export const ACCESS_PRICE_EUR = 0.99;

/** ACCESS_PRICE_EUR formatted for a locale, e.g. "€0.99" or "0,99 €". */
export function formatAccessPrice(locale: string): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(
    ACCESS_PRICE_EUR,
  );
}

/**
 * Product identifiers, the same in the App Store, Google Play and RevenueCat Web Billing.
 * RevenueCat entitlements and offerings use these too; see docs/payments.md.
 */
export const ACCESS_PRODUCT_IDS: Record<LicenceCategory, string> = {
  AM: "hh_am_30d",
  B: "hh_b_30d",
  C: "hh_c_30d",
  D: "hh_d_30d",
  CQC_MERCI: "hh_cqc_merci_30d",
  CQC_PERSONE: "hh_cqc_persone_30d",
};

/** The licence a store product unlocks. Google may append ":<base plan>" to the id. */
export function licenceFromProductId(productId: string): LicenceCategory | null {
  const id = productId.split(":")[0];
  return LICENCE_CATEGORIES.find((c) => ACCESS_PRODUCT_IDS[c] === id) ?? null;
}

/** One unlocked licence and when its access ends (ISO date-time). */
export const licenceAccessSchema = z.object({
  licence: licenceCategorySchema,
  expiresAt: z.string(),
});

export type LicenceAccess = z.infer<typeof licenceAccessSchema>;

/** GET /v1/me/access. Admins can open every licence without buying (`allLicences`). */
export const accessSchema = z.object({
  allLicences: z.boolean(),
  licences: z.array(licenceAccessSchema),
});

export type Access = z.infer<typeof accessSchema>;

/** Body of a 402 response: the licence must be unlocked first. */
export const lockedErrorSchema = z.object({
  error: z.literal("locked"),
  licence: licenceCategorySchema,
});

/** POST /v1/admin/users/:userId/access: give a learner free days (support, testing). */
export const grantAccessSchema = z.object({
  licence: licenceCategorySchema,
  days: z.number().int().min(1).max(366).default(ACCESS_DAYS),
});

/** POST /v1/admin/users/:userId/access/revoke */
export const revokeAccessSchema = z.object({ licence: licenceCategorySchema });
