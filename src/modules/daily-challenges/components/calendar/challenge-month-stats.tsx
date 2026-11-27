"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { CalendarMeta } from "../../types";

interface Props {
  meta?: CalendarMeta;
  isLoading: boolean;
}

export function ChallengeMonthStats({ meta, isLoading }: Props) {
  const { t } = useTranslation();

  if (isLoading || !meta) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
      </div>
    );
  }

  const missing = meta.days_without_questions.length;
  const percent = (value: number | null) => (value === null ? "—" : `${value}%`);
  const cards = [
    {
      label: t("daily_challenges.stats.days_with"),
      value: `${meta.days_with_questions} / ${meta.days_in_month}`,
      hint: t("daily_challenges.stats.questions_scheduled", { count: meta.total_questions }),
    },
    {
      label: t("daily_challenges.stats.days_without"),
      value: String(missing),
      hint: missing > 0 ? t("daily_challenges.stats.days_without_hint") : t("daily_challenges.stats.month_complete"),
      danger: missing > 0,
    },
    {
      label: t("daily_challenges.stats.participation"),
      value: percent(meta.participation_rate),
      hint: t("daily_challenges.stats.participation_hint", { count: meta.active_members }),
    },
    {
      label: t("daily_challenges.stats.accuracy"),
      value: percent(meta.accuracy),
      hint: t("daily_challenges.stats.answers_count", { count: meta.answers_count }),
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label} className="gap-1 py-4">
          <CardContent className="flex flex-col gap-1 px-4">
            <span className="text-sm text-muted-foreground">{card.label}</span>
            <span className={cn("text-2xl font-semibold tabular-nums", card.danger && "text-destructive")}>
              {card.value}
            </span>
            <span className="text-xs text-muted-foreground">{card.hint}</span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
