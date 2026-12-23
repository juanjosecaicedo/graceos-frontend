"use client"

import { CalendarDays, DollarSign, TrendingUp } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import { formatCurrency } from "@/lib/helpers"

interface DonationStatsCardsProps {
  totalDonations?: string
  monthlyIncome?: string
  recordsTotal?: number
  isLoading?: boolean
}

export function DonationStatsCards({
  totalDonations,
  monthlyIncome,
  recordsTotal,
  isLoading,
}: DonationStatsCardsProps) {
  const { t } = useTranslation()
  const count = recordsTotal ?? 0

  return (
    <StatCardsGrid
      ariaLabel={t("donations.stats.section_label")}
      isLoading={isLoading}
      skeletonCount={3}
    >
      <StatCard
        icon={CalendarDays}
        label={t("donations.stats.monthly_title")}
        value={formatCurrency(Number(monthlyIncome ?? 0))}
        tone="positive"
        valueClassName="text-2xl"
        note={t("donations.stats.monthly_subtitle")}
      />
      <StatCard
        icon={DollarSign}
        label={t("donations.stats.total_collected_title")}
        value={formatCurrency(Number(totalDonations ?? 0))}
        tone="positive"
        valueClassName="text-2xl"
        note={t("donations.stats.total_collected_subtitle")}
      />
      <StatCard
        icon={TrendingUp}
        label={t("donations.stats.total_records_title")}
        value={count}
        note={count === 1 ? t("donations.stats.record_singular") : t("donations.stats.record_plural")}
      />
    </StatCardsGrid>
  )
}
