import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { TFunction } from "@/context/i18n-context";

export interface HealthStatus {
  label: string;
  color: string;
  icon: LucideIcon;
}

export function getHealthStatus(ratio: number, t: TFunction): HealthStatus {
  if (ratio >= 0.2) return { label: t("finances.balance.excellent"), color: "bg-green-600", icon: TrendingUp };
  if (ratio >= 0.1) return { label: t("finances.balance.good"), color: "bg-green-600", icon: TrendingUp };
  if (ratio >= 0) return { label: t("finances.balance.stable"), color: "bg-warning", icon: Minus };
  if (ratio >= -0.1) return { label: t("finances.balance.warning"), color: "bg-warning", icon: TrendingDown };
  return { label: t("finances.balance.critical"), color: "bg-destructive", icon: TrendingDown };
}
