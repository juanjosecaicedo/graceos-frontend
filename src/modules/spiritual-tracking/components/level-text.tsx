"use client";

import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import { toLevelFilter } from "../utils/levels";

/** Assigned level. Values from old imports are shown as they were saved. */
export function LevelText({ level, className }: { level?: string | null; className?: string }) {
  const { t } = useTranslation();
  const key = toLevelFilter(level);
  const isUnassigned = key === "unassigned";

  return (
    <span className={cn(isUnassigned && "text-amber-700 dark:text-amber-300", className)}>
      {isUnassigned && level ? level : t(`spiritual_tracking_page.levels.${key}`)}
    </span>
  );
}
