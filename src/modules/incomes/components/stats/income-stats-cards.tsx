"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, Calendar } from "lucide-react";
import { useIncomeStats } from "../../hooks/useIncomeQueries";
import { formatPrice } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";

interface StatsCardsProps {
  churchId?: number;
  year?: number;
}

export function IncomeStatsCards({ churchId, year }: StatsCardsProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useIncomeStats({ churchId, year });

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-live="polite"
        className="grid gap-4 md:grid-cols-3 mb-5"
      >
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("incomes.stats.loading")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                aria-hidden="true"
                className="h-8 bg-muted animate-pulse rounded"
              />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!data?.data) return null;

  const monthCount = data.data.current_month.count;

  return (
    <div className="grid gap-4 md:grid-cols-3 mb-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            {t("incomes.stats.total_title")}
          </CardTitle>
          <DollarSign
            className="h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600 dark:text-green-400">
            {formatPrice(data.data.total_all_time)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {t("incomes.stats.total_subtitle")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            {t("incomes.stats.current_month_title")}
          </CardTitle>
          <Calendar
            className="h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {formatPrice(data.data.current_month.total)}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {t("incomes.stats.current_month_subtitle")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            {t("incomes.stats.month_records_title")}
          </CardTitle>
          <TrendingUp
            className="h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{monthCount}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {t(
              monthCount === 1
                ? "incomes.stats.month_records_singular"
                : "incomes.stats.month_records_plural",
              { count: monthCount },
            )}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
