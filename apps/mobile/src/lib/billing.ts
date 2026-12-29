import {
  type Access,
  type LicenceCategory,
  licenceFromProductId,
  ONLINE_PAYMENTS,
} from "@hhpatente/shared";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Platform } from "react-native";
import Purchases, { type PurchasesPackage } from "react-native-purchases";
import { apiFetch } from "./api";
import { useAuth } from "./auth";

/**
 * In-app purchases through RevenueCat (App Store / Google Play). RevenueCat's app user id is
 * our user id, so a purchase here also unlocks the web dashboard (and the other way round).
 * Our API records purchases from RevenueCat's webhook; the app then waits for /v1/me/access.
 *
 * Real purchases need a development or store build: in Expo Go the SDK runs in RevenueCat's
 * preview mode (screens work, purchases don't).
 *
 * Off while ONLINE_PAYMENTS is false: learners ask the admin for access instead.
 */
const API_KEY = Platform.select({
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
});

export const paymentsEnabled = ONLINE_PAYMENTS && Boolean(API_KEY);

let configuredFor: string | null = null;

async function purchasesFor(userId: string) {
  if (!API_KEY) throw new Error("RevenueCat API key is not set for this platform");
  if (configuredFor === null) {
    Purchases.configure({ apiKey: API_KEY, appUserID: userId });
  } else if (configuredFor !== userId) {
    await Purchases.logIn(userId);
  }
  configuredFor = userId;
  return Purchases;
}

/** The store package that sells a licence, from any offering. */
export function useLicencePackage(licence: LicenceCategory) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["rc-package", user?.id, licence],
    enabled: paymentsEnabled && Boolean(user),
    staleTime: 10 * 60 * 1000,
    queryFn: async (): Promise<PurchasesPackage | null> => {
      const offerings = await (await purchasesFor(user?.id ?? "")).getOfferings();
      for (const offering of Object.values(offerings.all)) {
        const pkg = offering.availablePackages.find(
          (p) => licenceFromProductId(p.product.identifier) === licence,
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

  async function buy(pkg: PurchasesPackage) {
    if (!user) return;
    setState("paying");
    try {
      await (await purchasesFor(user.id)).purchasePackage(pkg);
    } catch (error) {
      const cancelled = Boolean((error as { userCancelled?: boolean | null }).userCancelled);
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
    queryClient.invalidateQueries({ queryKey: ["access"] });
  }

  return { buy, state };
}
