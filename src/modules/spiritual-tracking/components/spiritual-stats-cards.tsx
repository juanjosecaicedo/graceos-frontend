"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Droplets, Heart, TrendingUp, Users } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { SPIRITUAL_MAX_SCORE } from "../utils/score-levels";

export interface SpiritualStatsSummary {
  total: number;
  active: number;
  baptized: number;
  avgScore: number;
  activePct: number;
  baptizedPct: number;
}

export function SpiritualStatsCards({
  stats,
  isLoading,
}: {
  stats: SpiritualStatsSummary;
  isLoading: boolean;
}) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{t("spiritual_tracking_page.stats.total_members")}</CardTitle>
          <div className="size-8 rounded-lg bg-muted/60 flex items-center justify-center text-muted-foreground shrink-0"><Users className="size-4" /></div>
        </CardHeader>
        <CardContent>
          {isLoading ? <Skeleton className="h-8 w-16" /> : (
            <div className="flex items-baseline gap-2">
              <div className="text-2xl font-bold text-foreground">{stats.total}</div>
              <span className="text-xs text-muted-foreground font-normal">{t("spiritual_tracking_page.stats.registered")}</span>
            </div>
          )}
        </CardContent>
      </Card>
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{t("spiritual_tracking_page.stats.active")}</CardTitle>
          <div className="size-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0"><Heart className="size-4" /></div>
        </CardHeader>
        <CardContent>
          {isLoading ? <Skeleton className="h-8 w-16" /> : (
            <div className="flex items-baseline gap-2">
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.active}</div>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">({stats.activePct}%)</span>
            </div>
          )}
        </CardContent>
      </Card>
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{t("spiritual_tracking_page.stats.baptized")}</CardTitle>
          <div className="size-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0"><Droplets className="size-4" /></div>
        </CardHeader>
        <CardContent>
          {isLoading ? <Skeleton className="h-8 w-16" /> : (
            <div className="flex items-baseline gap-2">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.baptized}</div>
              <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">({stats.baptizedPct}%)</span>
            </div>
          )}
        </CardContent>
      </Card>
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{t("spiritual_tracking_page.stats.avg_score")}</CardTitle>
          <div className="size-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0"><TrendingUp className="size-4" /></div>
        </CardHeader>
        <CardContent>
          {isLoading ? <Skeleton className="h-8 w-16" /> : (
            <div className="flex items-baseline gap-2">
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{stats.avgScore.toFixed(1)}</div>
              <span className="text-xs text-muted-foreground font-normal">/ {SPIRITUAL_MAX_SCORE} {t("spiritual_tracking_page.stats.pts")}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

