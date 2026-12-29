import {
  ACCESS_PRODUCT_IDS,
  type Access,
  type LicenceCategory,
  type Messages,
  ONLINE_PAYMENTS,
} from "@hhpatente/shared";
import type { Package, Purchases } from "@revenuecat/purchases-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { apiFetch } from "./api";
import { useAuth } from "./auth";

/**
 * Web payments through RevenueCat Web Billing. RevenueCat's app user id is our user id, so a
 * purchase here unlocks the mobile apps too (and the other way round). Our API learns about
 * purchases from RevenueCat's webhook; this page then waits for /v1/me/access to show them.
 *
 * Off while ONLINE_PAYMENTS is false: learners ask the admin for access instead.
 */
const API_KEY = import.meta.env.VITE_REVENUECAT_WEB_API_KEY as string | undefined;

export const paymentsEnabled = ONLINE_PAYMENTS && Boolean(API_KEY);

/** Name of the /prices page: without online payments it only shows which licences are open. */
export const accessPageName = (t: Messages) => (paymentsEnabled ? t.prices : t.access);

/** The RevenueCat SDK is large (~1 MB), so it is only downloaded when a payment screen needs it. */
const loadSdk = () => import("@revenuecat/purchases-js");

async function purchases(userId: string): Promise<Purchases> {
  if (!API_KEY) throw new Error("VITE_REVENUECAT_WEB_API_KEY is not set");
  const { Purchases } = await loadSdk();
  if (!Purchases.isConfigured()) return Purchases.configure({ apiKey: API_KEY, appUserId: userId });
  const shared = Purchases.getSharedInstance();
  if (shared.getAppUserId() !== userId) void shared.changeUser(userId);
  return shared;
}

/** The RevenueCat package that sells a licence, from any offering. */
export function useLicencePackage(licence: LicenceCategory) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["rc-package", user?.id, licence],
    enabled: paymentsEnabled && Boolean(user),
    staleTime: 10 * 60 * 1000,
    queryFn: async (): Promise<Package | null> => {
      const offerings = await (await purchases(user?.id ?? "")).getOfferings();
      for (const offering of Object.values(offerings.all)) {
        const pkg = offering.availablePackages.find(
          (p) => p.webBillingProduct.identifier === ACCESS_PRODUCT_IDS[licence],
        );
        if (pkg) return pkg;
      }
      return null;
    },
  });
}

type BuyState = "idle" | "paying" | "confirming" | "failed";

/** Buy a licence pass, then wait (up to a minute) until our API shows the access. */
export function useBuyLicence(licence: LicenceCategory) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [state, setState] = useState<BuyState>("idle");

  async function buy(pkg: Package) {
    if (!user) return;
    setState("paying");
    try {
      await (await purchases(user.id)).purchase({ rcPackage: pkg, customerEmail: user.email });
    } catch (error) {
      const { ErrorCode, PurchasesError } = await loadSdk();
      const cancelled =
        error instanceof PurchasesError && error.errorCode === ErrorCode.UserCancelledError;
      setState(cancelled ? "idle" : "failed");
      return;
    }
    setState("confirming");
    for (let attempt = 0; attempt < 30; attempt++) {
      const access = await apiFetch<Access>("/v1/me/access").catch(() => null);
      if (access?.licences.some((a) => a.licence === licence)) {
        queryClient.setQueryData(["access", user.id], access);
        setState("idle");
        return;
      }
      await new Promise((r) => setTimeout(r, 2000));
    }
    // Paid but the webhook hasn't arrived yet: refetch later, keep the message visible.
    queryClient.invalidateQueries({ queryKey: ["access"] });
  }

  return { buy, state };
}
