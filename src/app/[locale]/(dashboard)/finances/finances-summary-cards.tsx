"use client"

import { DollarSign, HeartHandshake, Receipt } from "lucide-react"
import { StatCard, StatCardsGrid, type StatDelta } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import { formatPrice } from "@/lib/utils"
import type { StatisticsResponse } from "@/modules/finances/types"

interface Props {
  statistics?: StatisticsResponse
}

export function FinancesSummaryCards({ statistics }: Props) {
  const { t } = useTranslation()

  const incomeDelta: StatDelta | undefined = statistics?.incomes
    ? {
        text: `${statistics.incomes.growthPercentage}%`,
        tone: statistics.incomes.vsPreviousMonth < 0 ? "up" : "down",
      }
    : undefined

  const expenseDelta: StatDelta | undefined = statistics?.expenses
    ? {
        text: `${statistics.expenses.vsPreviousMonth.toFixed(2)}%`,
        tone: statistics.expenses.vsPreviousMonth > 0 ? "up" : "down",
      }
    : undefined

  return (
    <StatCardsGrid ariaLabel={t("donations.page.summary.section_label")} skeletonCount={3}>
      <StatCard
        icon={DollarSign}
        label={t("donations.page.summary.monthly_incomes")}
        value={statistics?.incomes ? formatPrice(statistics.incomes.currentMonth) : "—"}
        valueClassName="text-2xl"
        tone={
          statistics?.incomes
            ? statistics.incomes.totalIncomesCurrentMonth > statistics.incomes.vsPreviousMonth
              ? "positive"
              : "negative"
            : "default"
        }
        delta={incomeDelta}
        note={
          statistics?.incomes
            ? t("donations.page.summary.vs_previous_month", { percentage: statistics.incomes.growthPercentage })
            : undefined
        }
      />
      <StatCard
        icon={Receipt}
        label={t("donations.page.summary.monthly_expenses")}
        value={statistics?.expenses ? formatPrice(statistics.expenses.currentMonth) : "—"}
        valueClassName="text-2xl"
        tone={
          statistics?.expenses
            ? statistics.expenses.vsPreviousMonth > 0
              ? "positive"
              : "negative"
            : "default"
        }
        delta={expenseDelta}
        note={
          statistics?.expenses
            ? t("donations.page.summary.vs_previous_month", {
                percentage: statistics.expenses.vsPreviousMonth.toFixed(2),
              })
            : undefined
        }
      />
      <StatCard
        icon={HeartHandshake}
        label={t("donations.page.summary.donations")}
        value={statistics?.donations ? formatPrice(statistics.donations.totalMonth) : "—"}
        valueClassName="text-2xl"
        tone="positive"
        note={statistics?.donations ? t("donations.page.summary.monthly_surplus") : undefined}
      />
    </StatCardsGrid>
  )
}
