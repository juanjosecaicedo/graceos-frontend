"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { useGlobalDailyVerseStats } from "../hooks/useDailyVerseStats";
import { VerseMetricsPanel } from "./VerseMetricsPanel";

export function GlobalStatsContent() {
  const { t } = useTranslation();
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const { data, isLoading } = useGlobalDailyVerseStats({
    from_date: fromDate || undefined,
    to_date: toDate || undefined,
  });

  const stats = data?.data;

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field>
            <FieldLabel>{t("daily_verse.filters.from_date")}</FieldLabel>
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel>{t("daily_verse.filters.to_date")}</FieldLabel>
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </Field>
        </CardContent>
      </Card>

      {isLoading && (
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      )}

      {stats && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                {t("daily_verse.stats.assignments_summary")}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <p className="text-xs text-muted-foreground">
                  {t("daily_verse.stats.total_assignments")}
                </p>
                <p className="text-2xl font-bold">{stats.assignments.total}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  {t("daily_verse.stats.published_count")}
                </p>
                <p className="text-2xl font-bold">{stats.assignments.published_count}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  {t("daily_verse.statuses.rejected")}
                </p>
                <p className="text-2xl font-bold">
                  {stats.assignments.by_status.rejected ?? 0}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  {t("daily_verse.statuses.expired")}
                </p>
                <p className="text-2xl font-bold">
                  {stats.assignments.by_status.expired ?? 0}
                </p>
              </div>
            </CardContent>
          </Card>

          <VerseMetricsPanel views={stats.views} byChurch={stats.by_church} />
        </>
      )}
    </div>
  );
}
