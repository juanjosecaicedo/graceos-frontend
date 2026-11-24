"use client";

import { useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { useGlobalDailyVerseStats } from "../hooks/useDailyVerseStats";
import { VerseMetricsPanel } from "./VerseMetricsPanel";
import { AssignmentsSummaryCard } from "./stats/AssignmentsSummaryCard";
import { EngagementSummaryCard } from "./stats/EngagementSummaryCard";
import { StatsDateFilterBar } from "./stats/StatsDateFilterBar";
import { StatsLoadingSkeleton } from "./stats/StatsLoadingSkeleton";

function formatDateInput(date: Date) {
  return date.toISOString().split("T")[0];
}

export function GlobalStatsContent() {
  const { t } = useTranslation();
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [activePreset, setActivePreset] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useGlobalDailyVerseStats({
    from_date: fromDate || undefined,
    to_date: toDate || undefined,
  });

  const handleApplyPreset = (days: number | null) => {
    setActivePreset(days);
    if (days === null) {
      setFromDate("");
      setToDate("");
      return;
    }
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    setFromDate(formatDateInput(start));
    setToDate(formatDateInput(end));
  };

  const stats = data?.data;

  return (
    <div className="space-y-6">
      <StatsDateFilterBar
        fromDate={fromDate}
        toDate={toDate}
        activePreset={activePreset}
        onFromDateChange={(val) => {
          setActivePreset(null);
          setFromDate(val);
        }}
        onToDateChange={(val) => {
          setActivePreset(null);
          setToDate(val);
        }}
        onApplyPreset={handleApplyPreset}
      />

      {isLoading && <StatsLoadingSkeleton />}

      {isError && !isLoading && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <AlertCircle className="size-6 text-destructive" aria-hidden="true" />
            <p className="text-sm font-medium">{t("daily_verse.stats.load_error")}</p>
            <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="mr-1.5 size-3.5" aria-hidden="true" />
              {t("daily_verse.stats.retry")}
            </Button>
          </CardContent>
        </Card>
      )}

      {stats && (
        <div className="space-y-4">
          <AssignmentsSummaryCard assignments={stats.assignments} />
          {stats.engagement && <EngagementSummaryCard engagement={stats.engagement} />}
          <VerseMetricsPanel views={stats.views} byChurch={stats.by_church} />
        </div>
      )}
    </div>
  );
}
