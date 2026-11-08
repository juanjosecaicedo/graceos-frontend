"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, TrendingUp, TrendingDown } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import { StatisticsResponse } from "@/modules/finances/types";

interface Props {
  statistics?: StatisticsResponse;
}

export function FinancesSummaryCards({ statistics }: Props) {
  const { t } = useTranslation();

  return (
    <section aria-label={t("donations.page.summary.section_label")} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("donations.page.summary.monthly_incomes")}</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          {statistics?.incomes && (
            <>
              <div className={cn("text-2xl font-bold", statistics.incomes.totalIncomesCurrentMonth > statistics.incomes.vsPreviousMonth ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400")}>
                {formatPrice(statistics.incomes.currentMonth)}
              </div>
              <p className="text-xs text-muted-foreground">
                {statistics.incomes.vsPreviousMonth < 0 ? (
                  <TrendingUp className="inline h-3 w-3 mr-1" aria-hidden="true" />
                ) : (
                  <TrendingDown className="inline h-3 w-3 mr-1" aria-hidden="true" />
                )}
                {t("donations.page.summary.vs_previous_month", { percentage: statistics.incomes.growthPercentage })}
              </p>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("donations.page.summary.monthly_expenses")}</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          {statistics?.expenses && (
            <>
              <div className={cn("text-2xl font-bold", statistics.expenses.vsPreviousMonth > 0 ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400")}>
                {formatPrice(statistics.expenses.currentMonth)}
              </div>
              <p className="text-xs text-muted-foreground">
                {statistics.expenses.vsPreviousMonth > 0 ? (
                  <TrendingUp className="inline h-3 w-3 mr-1" aria-hidden="true" />
                ) : (
                  <TrendingDown className="inline h-3 w-3 mr-1" aria-hidden="true" />
                )}
                {t("donations.page.summary.vs_previous_month", { percentage: statistics.expenses.vsPreviousMonth.toFixed(2) })}
              </p>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("donations.page.summary.donations")}</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          {statistics?.donations && (
            <>
              <div className="text-2xl font-bold text-green-700 dark:text-green-400">
                {formatPrice(statistics.donations.totalMonth)}
              </div>
              <p className="text-xs text-muted-foreground">{t("donations.page.summary.monthly_surplus")}</p>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

