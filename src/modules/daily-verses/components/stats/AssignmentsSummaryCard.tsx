"use client";

import { CalendarCheck2, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import type { DailyVerseGlobalStats } from "../../types";

interface AssignmentsSummaryCardProps {
  assignments: DailyVerseGlobalStats["assignments"];
}

export function AssignmentsSummaryCard({ assignments }: AssignmentsSummaryCardProps) {
  const { t } = useTranslation();
  const rejected = assignments.by_status.rejected ?? 0;
  const expired = assignments.by_status.expired ?? 0;
  const publishRate =
    assignments.total > 0
      ? Math.round((assignments.published_count / assignments.total) * 100)
      : 0;

  const items = [
    {
      label: t("daily_verse.stats.total_assignments"),
      value: assignments.total,
      icon: CalendarCheck2,
      tone: "text-foreground",
      iconTone: "text-muted-foreground bg-muted",
    },
    {
      label: t("daily_verse.stats.published_count"),
      value: assignments.published_count,
      icon: CheckCircle2,
      tone: "text-primary",
      iconTone: "text-primary bg-primary/10",
    },
    {
      label: t("daily_verse.statuses.rejected"),
      value: rejected,
      icon: XCircle,
      tone: rejected > 0 ? "text-destructive" : "text-foreground",
      iconTone: rejected > 0 ? "text-destructive bg-destructive/10" : "text-muted-foreground bg-muted",
    },
    {
      label: t("daily_verse.statuses.expired"),
      value: expired,
      icon: Clock,
      tone: "text-muted-foreground",
      iconTone: "text-muted-foreground bg-muted",
    },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
        <CardTitle className="text-base font-semibold">
          {t("daily_verse.stats.assignments_summary")}
        </CardTitle>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{t("daily_verse.stats.publish_rate")}</span>
          <span className="rounded-md bg-primary/10 px-2 py-0.5 font-semibold tabular-nums text-primary">
            {publishRate}%
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${Math.min(publishRate, 100)}%` }}
          />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-between gap-2 rounded-lg border bg-background/60 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs text-muted-foreground">{item.label}</p>
                  <p className={`mt-1 text-2xl font-bold tabular-nums tracking-tight ${item.tone}`}>
                    {item.value.toLocaleString()}
                  </p>
                </div>
                <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${item.iconTone}`}>
                  <Icon className="size-4" aria-hidden="true" />
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
