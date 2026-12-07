"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useDailyChallengeSummary } from "../../hooks/useDailyChallengesQueries";
import { NoQuestionAlert } from "./no-question-alert";
import { WidgetKpis } from "./widget-kpis";
import { WidgetLeaders } from "./widget-leaders";
import { WidgetTrendChart } from "./widget-trend-chart";

/** Daily challenge overview for the admin dashboard, following its church filter. */
export function DailyChallengeWidget({ church }: { church?: number | string }) {
  const { t, locale } = useTranslation();
  const { hasPermission } = useAuth();
  const allowed = hasPermission(PERMISSIONS.DAILY_CHALLENGES.STATS);
  const { data, isLoading } = useDailyChallengeSummary(church, "month", allowed);
  const summary = data?.data;

  if (!allowed || (summary && !summary.enabled)) return null;

  return (
    <section className="flex min-w-0 flex-[2_1_560px] flex-col rounded-[14px] border bg-card max-sm:basis-full">
      <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
        <h2 className="text-[15px] font-semibold">{t("daily_challenges.widget.title")}</h2>
        <Link href={`/${locale}/daily-challenges`} className="flex items-center gap-1 text-xs font-medium text-primary">
          {t("daily_challenges.widget.open")}
          <ArrowRight className="size-3" />
        </Link>
      </div>
      {isLoading || !summary ? (
        <Skeleton className="m-5 h-64 rounded-xl" />
      ) : (
        <>
          <WidgetKpis summary={summary} />
          <div className="flex flex-col gap-4 p-5">
            {summary.today.questions === 0 && <NoQuestionAlert date={summary.date} />}
            <div className="grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <WidgetTrendChart trend={summary.trend} />
              <WidgetLeaders summary={summary} />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
