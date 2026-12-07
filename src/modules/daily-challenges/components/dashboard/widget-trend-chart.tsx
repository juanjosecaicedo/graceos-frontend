"use client";

import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { DailyChallengeSummary } from "../../types";

/** Distinct participants per day over the last 7 days. */
export function WidgetTrendChart({ trend }: { trend: DailyChallengeSummary["trend"] }) {
  const { t, locale } = useTranslation();
  const max = Math.max(1, ...trend.map((day) => day.participants));

  return (
    <div className="flex flex-col gap-3">
      <span className="text-[13px] font-medium">{t("daily_challenges.widget.trend_title")}</span>
      <ul className="flex h-[180px] items-end justify-between gap-2">
        {trend.map((day, index) => (
          <li key={day.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className="text-xs font-semibold tabular-nums">{day.participants}</span>
            <span
              className={cn(
                "w-full max-w-9 rounded-t-md",
                index === trend.length - 1 ? "bg-primary" : "bg-[oklch(0.86_0.06_150)] dark:bg-primary/35",
              )}
              style={{ height: `${Math.max(2, (day.participants / max) * 130)}px` }}
            />
            <span className="text-xs text-muted-foreground">
              {new Date(`${day.date}T12:00:00`).toLocaleDateString(locale, { weekday: "short" }).replace(".", "")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
