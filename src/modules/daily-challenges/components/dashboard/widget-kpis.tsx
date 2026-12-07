"use client";

import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { DailyChallengeSummary } from "../../types";

const percent = (value: number | null) => (value === null ? "—" : `${value}%`);

/** Four headline numbers: today's participation and accuracy, streaks and gaps. */
export function WidgetKpis({ summary }: { summary: DailyChallengeSummary }) {
  const { t } = useTranslation();
  const gaps = summary.upcoming_days_without_questions.length;
  const items = [
    { label: "participants_today", value: String(summary.today.participants) },
    { label: "accuracy_today", value: percent(summary.today.accuracy) },
    { label: "active_streaks", value: String(summary.streaks.active) },
    { label: "upcoming_gaps", value: String(gaps), danger: gaps > 0 },
  ];

  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] divide-x border-b">
      {items.map((item) => (
        <div key={item.label} className="px-4 py-3">
          <dt className="text-xs text-muted-foreground">{t(`daily_challenges.widget.${item.label}`)}</dt>
          <dd className={cn("text-[22px] font-semibold tabular-nums", item.danger && "text-destructive")}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
