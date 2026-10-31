"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, DollarSign, CalendarDays } from "lucide-react";
import { formatCurrency } from "@/lib/helpers";
import { useTranslation } from "@/context/i18n-context";

interface DonationStatsCardsProps {
  totalDonations?: string;
  monthlyIncome?: string;
  recordsTotal?: number;
  isLoading?: boolean;
}

export function DonationStatsCards({
  totalDonations,
  monthlyIncome,
  recordsTotal,
  isLoading,
}: DonationStatsCardsProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <section
        aria-label={t("donations.stats.section_label")}
        aria-busy="true"
        role="status"
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("donations.stats.loading")}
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
      </section>
    );
  }

  const totalCount = recordsTotal ?? 0;

  return (
    <section
      aria-label={t("donations.stats.section_label")}
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
    >
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            {t("donations.stats.monthly_title")}
          </CardTitle>
          <CalendarDays
            className="h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-700 dark:text-green-400">
            {formatCurrency(Number(monthlyIncome ?? 0))}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {t("donations.stats.monthly_subtitle")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            {t("donations.stats.total_collected_title")}
          </CardTitle>
          <DollarSign
            className="h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-700 dark:text-green-400">
            {formatCurrency(Number(totalDonations ?? 0))}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {t("donations.stats.total_collected_subtitle")}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">
            {t("donations.stats.total_records_title")}
          </CardTitle>
          <TrendingUp
            className="h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalCount}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {totalCount === 1
              ? t("donations.stats.record_singular")
              : t("donations.stats.record_plural")}
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
