"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Trophy } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useDailyChallengeSummary } from "../../hooks/useDailyChallengesQueries";
import { LeaderboardPeriod } from "../../types";
import { WidgetKpis } from "./widget-kpis";
import { WidgetLeaders } from "./widget-leaders";
import { WidgetTrendChart } from "./widget-trend-chart";

/** Daily challenge overview for the admin dashboard, following its church filter. */
export function DailyChallengeWidget({ church }: { church?: number | string }) {
  const { t, locale } = useTranslation();
  const { hasPermission } = useAuth();
  const allowed = hasPermission(PERMISSIONS.DAILY_CHALLENGES.STATS);
  const [period, setPeriod] = useState<LeaderboardPeriod>("month");
  const { data, isLoading } = useDailyChallengeSummary(church, period, allowed);
  const summary = data?.data;

  if (!allowed || (summary && !summary.enabled)) return null;

  return (
    <Card className="border-border/60 shadow-xs">
      <CardHeader className="flex flex-row items-start justify-between gap-3 border-b bg-muted/20 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Trophy className="size-4" aria-hidden="true" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold tracking-tight">{t("daily_challenges.widget.title")}</CardTitle>
            <CardDescription className="text-xs">{t("daily_challenges.widget.description")}</CardDescription>
          </div>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/${locale}/daily-challenges`}>
            {t("daily_challenges.widget.open")}
            <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 pt-4">
        {isLoading || !summary ? (
          <Skeleton className="h-64 w-full rounded-xl" />
        ) : (
          <>
            {summary.today.questions === 0 && (
              <Alert variant="destructive">
                <AlertCircle />
                <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
                  {t("daily_challenges.widget.no_question_today")}
                  {hasPermission(PERMISSIONS.DAILY_CHALLENGES.CREATE) && (
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/${locale}/daily-challenges/create?date=${summary.date}`}>
                        {t("daily_challenges.widget.create_today")}
                      </Link>
                    </Button>
                  )}
                </AlertDescription>
              </Alert>
            )}
            <WidgetKpis summary={summary} />
            <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <WidgetTrendChart trend={summary.trend} />
              <WidgetLeaders summary={summary} period={period} onPeriodChange={setPeriod} />
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
