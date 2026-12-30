"use client";

import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import type { SpiritualLevelFilter, SpiritualTrackingSummary } from "../types";
import { LEVEL_BAR_CLASS, LEVEL_FILTERS } from "../utils/levels";

interface LevelDistributionProps {
  summary: SpiritualTrackingSummary;
  value: string;
  onToggle: (level: SpiritualLevelFilter) => void;
}

/** How many members the pastoral team placed on each level. Each level filters the list. */
export function LevelDistribution({ summary, value, onToggle }: LevelDistributionProps) {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="level-distribution-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="level-distribution-title" className="text-base font-semibold">
          {t("spiritual_tracking_page.distribution.title")}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t("spiritual_tracking_page.distribution.totals", {
            total: summary.total_members,
            baptized: summary.baptized_members,
          })}
        </p>
      </div>
      <div className="flex h-4 gap-0.5" aria-hidden="true">
        {LEVEL_FILTERS.filter((level) => summary.levels[level] > 0).map((level) => (
          <span key={level} className={cn("rounded-sm", LEVEL_BAR_CLASS[level])} style={{ flex: `${summary.levels[level]} 1 0` }} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {LEVEL_FILTERS.map((level) => (
          <button
            key={level}
            type="button"
            aria-pressed={value === level}
            onClick={() => onToggle(level)}
            className="flex min-h-14 items-center gap-3 rounded-lg border border-border bg-card px-3 py-2 text-left outline-none transition-colors hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:border-foreground aria-pressed:bg-muted"
          >
            <span className={cn("size-3 shrink-0 rounded-[3px]", LEVEL_BAR_CLASS[level])} aria-hidden="true" />
            <span className="flex min-w-0 flex-col">
              <span className="text-lg leading-tight font-bold tabular-nums">{summary.levels[level]}</span>
              <span className="text-xs text-muted-foreground">{t(`spiritual_tracking_page.levels.${level}`)}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
