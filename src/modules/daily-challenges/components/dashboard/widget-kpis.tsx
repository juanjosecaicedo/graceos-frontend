"use client";

import { CalendarX, Flame, Target, Users } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { DailyChallengeSummary } from "../../types";

const percent = (value: number | null) => (value === null ? "—" : `${value}%`);

/** Four headline numbers: today's participation and accuracy, streaks and gaps. */
export function WidgetKpis({ summary }: { summary: DailyChallengeSummary }) {
  const { t } = useTranslation();
  const gaps = summary.upcoming_days_without_questions.length;

  const items = [
    {
      icon: Users,
      label: t("daily_challenges.widget.participants_today"),
      value: String(summary.today.participants),
      hint: t("daily_challenges.widget.participation_of", {
        rate: percent(summary.today.participation_rate),
        count: summary.active_members,
      }),
    },
    {
      icon: Target,
      label: t("daily_challenges.widget.accuracy_today"),
      value: percent(summary.today.accuracy),
      hint: t("daily_challenges.widget.answers_count", { count: summary.today.answers }),
    },
    {
      icon: Flame,
      label: t("daily_challenges.widget.active_streaks"),
      value: String(summary.streaks.active),
      hint: t("daily_challenges.widget.longest_streak", { count: summary.streaks.longest }),
    },
    {
      icon: CalendarX,
      label: t("daily_challenges.widget.upcoming_gaps"),
      value: String(gaps),
      hint: gaps > 0 ? t("daily_challenges.widget.upcoming_gaps_hint") : t("daily_challenges.widget.week_covered"),
      danger: gaps > 0,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(({ icon: Icon, label, value, hint, danger }) => (
        <div key={label} className="flex flex-col gap-1 rounded-xl border p-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Icon className={cn("size-3.5", danger && "text-destructive")} aria-hidden="true" />
            <span className="truncate">{label}</span>
          </div>
          <span className={cn("text-2xl font-bold tabular-nums tracking-tight", danger && "text-destructive")}>
            {value}
          </span>
          <span className="text-[11px] leading-snug text-muted-foreground">{hint}</span>
        </div>
      ))}
    </div>
  );
}
