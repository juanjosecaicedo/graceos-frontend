"use client";

import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, DollarSign, TrendingUp, TrendingDown } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
import CampaignsContent from "@/modules/donations/components/campaigns-content";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { useFinancesStatistics } from "@/modules/finances/hooks/useFinancesQueries";
import { useTranslation } from "@/context/i18n-context";

export default function FinancesPage() {
  const { t } = useTranslation();
  const { setBreadcrumbs } = useBreadcrumbs();

  const { data: statisticsResponse } = useFinancesStatistics();

  useEffect(() => {
    setBreadcrumbs([{ label: t("donations.page.title"), href: "/finances" }]);
  }, [setBreadcrumbs, t]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {t("donations.page.title")}
          </h1>
          <p className="text-muted-foreground">
            {t("donations.page.description")}
          </p>
        </div>
        <div className="flex gap-2 hidden">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" aria-hidden="true" />
            {t("donations.actions.export")}
          </Button>
        </div>
      </div>

      <section
        aria-label={t("donations.page.summary.section_label")}
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("donations.page.summary.monthly_incomes")}
            </CardTitle>
            <DollarSign
              className="h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            {statisticsResponse?.incomes && (
              <>
                <div
                  className={cn(
                    "text-2xl font-bold",
                    statisticsResponse.incomes.totalIncomesCurrentMonth >
                      statisticsResponse.incomes.vsPreviousMonth
                      ? "text-green-700 dark:text-green-400"
                      : "text-red-700 dark:text-red-400",
                  )}
                >
                  {formatPrice(statisticsResponse?.incomes.currentMonth)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {statisticsResponse?.incomes.vsPreviousMonth < 0 ? (
                    <TrendingUp
                      className="inline h-3 w-3 mr-1"
                      aria-hidden="true"
                    />
                  ) : (
                    <TrendingDown
                      className="inline h-3 w-3 mr-1"
                      aria-hidden="true"
                    />
                  )}
                  {t("donations.page.summary.vs_previous_month", {
                    percentage: statisticsResponse.incomes.growthPercentage,
                  })}
                </p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("donations.page.summary.monthly_expenses")}
            </CardTitle>
            <DollarSign
              className="h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            {statisticsResponse?.expenses && (
              <>
                <div
                  className={cn(
                    "text-2xl font-bold",
                    statisticsResponse.expenses.vsPreviousMonth > 0
                      ? "text-green-700 dark:text-green-400"
                      : "text-red-700 dark:text-red-400",
                  )}
                >
                  {formatPrice(statisticsResponse?.expenses.currentMonth)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {statisticsResponse?.expenses.vsPreviousMonth > 0 ? (
                    <TrendingUp
                      className="inline h-3 w-3 mr-1"
                      aria-hidden="true"
                    />
                  ) : (
                    <TrendingDown
                      className="inline h-3 w-3 mr-1"
                      aria-hidden="true"
                    />
                  )}
                  {t("donations.page.summary.vs_previous_month", {
                    percentage:
                      statisticsResponse?.expenses.vsPreviousMonth.toFixed(2),
                  })}
                </p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("donations.page.summary.donations")}
            </CardTitle>
            <DollarSign
              className="h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
          </CardHeader>
          <CardContent>
            {statisticsResponse?.donations && (
              <>
                <div className="text-2xl font-bold text-green-700 dark:text-green-400">
                  {formatPrice(statisticsResponse.donations.totalMonth)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("donations.page.summary.monthly_surplus")}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </section>

      <div className="space-y-4">
        <CampaignsContent />
      </div>
    </div>
  );
}
