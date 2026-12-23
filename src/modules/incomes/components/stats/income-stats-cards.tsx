"use client"

import { Calendar, DollarSign, TrendingUp } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import { formatPrice } from "@/lib/utils"
import { useIncomeStats } from "../../hooks/useIncomeQueries"

interface StatsCardsProps {
  churchId?: number
  year?: number
}

export function IncomeStatsCards({ churchId, year }: StatsCardsProps) {
  const { t } = useTranslation()
  const { data, isLoading } = useIncomeStats({ churchId, year })

  if (!isLoading && !data?.data) return null
  const monthCount = data?.data?.current_month.count ?? 0

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={3} className="mb-5">
      <StatCard
        icon={DollarSign}
        label={t("incomes.stats.total_title")}
        value={formatPrice(data?.data?.total_all_time ?? 0)}
        tone="positive"
        valueClassName="text-2xl"
        note={t("incomes.stats.total_subtitle")}
      />
      <StatCard
        icon={Calendar}
        label={t("incomes.stats.current_month_title")}
        value={formatPrice(data?.data?.current_month.total ?? 0)}
        valueClassName="text-2xl"
        note={t("incomes.stats.current_month_subtitle")}
      />
      <StatCard
        icon={TrendingUp}
        label={t("incomes.stats.month_records_title")}
        value={monthCount}
        note={t(
          monthCount === 1 ? "incomes.stats.month_records_singular" : "incomes.stats.month_records_plural",
          { count: monthCount }
        )}
      />
    </StatCardsGrid>
  )
}
