"use client";

import { CourseLevel, CourseStatus } from "@/modules/schools-training/types";
import { useTranslation } from "@/context/i18n-context";
import { GraduationCap } from "lucide-react";

const BANNER_THEMES: Record<
  CourseLevel,
  { bg: string; pillText: string; tagText: string; iconColor: string }
> = {
  basic: { bg: "bg-sky-500/12 dark:bg-sky-500/15", pillText: "text-sky-700 dark:text-sky-300", tagText: "text-sky-800 dark:text-sky-300", iconColor: "text-sky-600/85 dark:text-sky-400/80" },
  intermediate: { bg: "bg-amber-500/15 dark:bg-amber-500/15", pillText: "text-amber-800 dark:text-amber-300", tagText: "text-amber-900 dark:text-amber-300", iconColor: "text-amber-700/85 dark:text-amber-400/80" },
  advanced: { bg: "bg-violet-500/12 dark:bg-violet-500/15", pillText: "text-violet-700 dark:text-violet-300", tagText: "text-violet-800 dark:text-violet-300", iconColor: "text-violet-600/85 dark:text-violet-400/80" },
};

export function formatCourseDuration(minutes: number, t: (key: string, params?: Record<string, string | number>) => string) {
  if (!minutes || minutes <= 0) return t("schools.card.duration_empty");
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (hours === 0) return t("schools.card.duration_minutes", { minutes: rem });
  if (rem === 0) return t("schools.card.duration_hours", { hours });
  return t("schools.card.duration_hours_minutes", { hours, minutes: rem });
}

export function formatRelativeUpdated(dateStr: string, t: (key: string, params?: Record<string, string | number>) => string) {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  const diffDays = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86_400_000));
  if (diffDays === 0) return t("schools.card.updated_today");
  if (diffDays === 1) return t("schools.card.updated_yesterday");
  if (diffDays < 7) return t("schools.card.updated_days_ago", { count: diffDays });
  if (diffDays < 30) return t("schools.card.updated_weeks_ago", { count: Math.floor(diffDays / 7) });
  return t("schools.card.updated_months_ago", { count: Math.max(1, Math.floor(diffDays / 30)) });
}

interface CourseCardBannerProps {
  level: CourseLevel;
  status: CourseStatus;
  isPublic: boolean;
  isUnderConstruction?: boolean;
  thumbnailUrl?: string | null;
  onClick?: () => void;
}

export function CourseCardBanner({ level, status, isPublic, isUnderConstruction, thumbnailUrl, onClick }: CourseCardBannerProps) {
  const { t } = useTranslation();
  const theme = BANNER_THEMES[level] || BANNER_THEMES.basic;
  const isActive = status === "active";

  return (
    <div
      onClick={onClick}
      className={`relative h-28 w-full overflow-hidden p-3.5 flex flex-col justify-between cursor-pointer select-none ${theme.bg}`}
      style={{ backgroundImage: "radial-gradient(currentColor 0.75px, transparent 0.75px)", backgroundSize: "12px 12px" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {thumbnailUrl && <img src={thumbnailUrl} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />}
      {thumbnailUrl && <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/30" />}
      <div className="flex items-center justify-between gap-2 relative z-10">
        <div className="flex items-center gap-1.5">
          <span className={`px-2.5 py-0.5 rounded-full bg-background/90 backdrop-blur-xs text-[11px] font-semibold shadow-2xs ${theme.pillText}`}>
            {t(`schools.levels.${level}`)}
          </span>
          {isUnderConstruction && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500/90 text-white text-[10px] font-semibold shadow-2xs">
              {t("schools.card.under_construction")}
            </span>
          )}
        </div>
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold backdrop-blur-xs shadow-2xs bg-background/85 ${isActive ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground"}`}>
          <span className={`size-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-muted-foreground"}`} />
          {t(`schools.status.${status}`)}
        </span>
      </div>
      <span className={`text-xs font-bold tracking-tight relative z-10 ${thumbnailUrl ? "text-white" : theme.tagText}`}>
        {t(isPublic ? "schools.card.public_to_members" : "schools.card.private_to_members")}
      </span>
      {!thumbnailUrl && <GraduationCap className={`size-24 absolute -right-2 -bottom-4 stroke-[1.5] transition-transform duration-300 group-hover:scale-105 ${theme.iconColor}`} />}
    </div>
  );
}
