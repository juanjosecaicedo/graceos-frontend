"use client";

import { Building2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import type { DailyVerseChurchStatsRow, DailyVerseViewStatsSummary } from "../types";
import { ChurchBreakdownTableCard } from "./stats/ChurchBreakdownTableCard";
import { ChurchViewsChartCard } from "./stats/ChurchViewsChartCard";
import { VerseOverviewGrid } from "./stats/VerseOverviewGrid";

interface Props {
  views: DailyVerseViewStatsSummary;
  byChurch: DailyVerseChurchStatsRow[];
}

export function VerseMetricsPanel({ views, byChurch }: Props) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <VerseOverviewGrid views={views} />

      {byChurch.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChurchViewsChartCard byChurch={byChurch} />
          <ChurchBreakdownTableCard byChurch={byChurch} />
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10 text-center">
            <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Building2 className="size-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium">{t("daily_verse.stats.empty_church_title")}</p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              {t("daily_verse.stats.empty_church_desc")}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
