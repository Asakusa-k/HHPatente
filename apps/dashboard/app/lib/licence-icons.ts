import type { LicenceCategory } from "@hhpatente/shared";
import { Bike, Bus, Car, type LucideIcon, Package, Truck, Users } from "lucide-react";

/** One icon per licence, for cards and price lists. */
export const LICENCE_ICON: Record<LicenceCategory, LucideIcon> = {
  AM: Bike,
  B: Car,
  C: Truck,
  D: Bus,
  CQC_MERCI: Package,
  CQC_PERSONE: Users,
};
