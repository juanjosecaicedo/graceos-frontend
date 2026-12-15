import type { TFunction } from "@/context/i18n-context";
import type { SpiritualBreakdown } from "../types";

export const SPIRITUAL_MAX_SCORE = 100;

export const SPIRITUAL_BREAKDOWN_MAX: Record<keyof SpiritualBreakdown, number> = {
  event_attendance: 25,
  service_attendance: 15,
  seniority: 10,
  team: 10,
  pastor: 10,
  church_responsible: 10,
  baptized: 5,
  daily_challenge: 15,
};

export type SpiritualLevelKey = "leader" | "mature" | "growing" | "new_believer";

export function getSpiritualLevelKey(score: number): SpiritualLevelKey {
  if (score >= 75) return "leader";
  if (score >= 50) return "mature";
  if (score >= 25) return "growing";
  return "new_believer";
}

export function getSpiritualScoreLevel(
  score: number,
  t: TFunction,
): {
  key: SpiritualLevelKey;
  label: string;
  colorClass: string;
  indicatorColor: string;
} {
  const key = getSpiritualLevelKey(score);
  if (key === "leader") {
    return {
      key,
      label: t("spiritual_tracking_page.levels.leader"),
      colorClass: "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-300/60 dark:border-purple-800",
      indicatorColor: "bg-purple-500 dark:bg-purple-400",
    };
  }
  if (key === "mature") {
    return {
      key,
      label: t("spiritual_tracking_page.levels.mature"),
      colorClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-300/60 dark:border-emerald-800",
      indicatorColor: "bg-emerald-500 dark:bg-emerald-400",
    };
  }
  if (key === "growing") {
    return {
      key,
      label: t("spiritual_tracking_page.levels.growing"),
      colorClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-300/60 dark:border-amber-800",
      indicatorColor: "bg-amber-500 dark:bg-amber-400",
    };
  }
  return {
    key,
    label: t("spiritual_tracking_page.levels.new_believer"),
    colorClass: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-300/60 dark:border-blue-800",
    indicatorColor: "bg-blue-500 dark:bg-blue-400",
  };
}

