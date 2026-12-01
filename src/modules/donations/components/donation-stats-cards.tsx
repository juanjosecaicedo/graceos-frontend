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
      <section aria-label={t("donations.stats.section_label")} aria-busy="true" role="status" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t("donations.stats.loading")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div aria-hidden="true" className="h-8 bg-muted animate-pulse rounded" />
            </CardContent>
          </Card>
        ))}
      </section>
    );
  }

  const count = recordsTotal ?? 0;
  const cards = [
    {
      title: t("donations.stats.monthly_title"),
      icon: CalendarDays,
      value: formatCurrency(Number(monthlyIncome ?? 0)),
      subtitle: t("donations.stats.monthly_subtitle"),
      highlight: true,
    },
    {
      title: t("donations.stats.total_collected_title"),
      icon: DollarSign,
      value: formatCurrency(Number(totalDonations ?? 0)),
      subtitle: t("donations.stats.total_collected_subtitle"),
      highlight: true,
    },
    {
      title: t("donations.stats.total_records_title"),
      icon: TrendingUp,
      value: count,
      subtitle: count === 1 ? t("donations.stats.record_singular") : t("donations.stats.record_plural"),
      highlight: false,
    },
  ];

  return (
    <section aria-label={t("donations.stats.section_label")} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${card.highlight ? "text-green-700 dark:text-green-400" : ""}`}>
                {card.value}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{card.subtitle}</p>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
