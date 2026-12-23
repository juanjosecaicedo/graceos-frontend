"use client"

import { AlertCircle, Calendar, Receipt } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import { formatCurrency } from "@/lib/helpers"
import { useExpensesStats } from "../../hooks/useExpensesQueries"

interface StatsCardsProps {
  churchId?: number
  year?: number
}

export function ExpenseStatsCards({ churchId, year }: StatsCardsProps) {
  const { t } = useTranslation()
  const { data, isLoading } = useExpensesStats({ churchId, year })

  if (!isLoading && !data?.data) return null
  const monthCount = data?.data?.current_month.count ?? 0

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={3}>
      <StatCard
        icon={Receipt}
        label={t("expenses.stats.total_expenses")}
        value={formatCurrency(data?.data?.total_all_time ?? 0)}
        tone="negative"
        valueClassName="text-2xl"
        note={t("expenses.stats.all_records")}
      />
      <StatCard
        icon={Calendar}
        label={t("expenses.stats.current_month")}
        value={formatCurrency(data?.data?.current_month.total ?? 0)}
        valueClassName="text-2xl"
        note={t("expenses.stats.current_month_total")}
      />
      <StatCard
        icon={AlertCircle}
        label={t("expenses.stats.month_records")}
        value={monthCount}
        note={
          monthCount === 1
            ? t("expenses.stats.month_record_single")
            : t("expenses.stats.month_record_plural")
        }
      />
    </StatCardsGrid>
  )
}
