"use client"

import { Coins, DollarSign, Sparkles, Wrench } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import type { InventoryAttributes } from "../types"
import { formatInventoryDate, formatInventoryNumber } from "../utils/format"

interface Props {
  attr: InventoryAttributes
  acquisitionValue: number
  totalExpenses: number
  tco: number
  maintenancesCount: number
  locale: string
  t: (key: string, values?: Record<string, string | number>) => string
}

export function InventoryDetailKpiCards({
  attr,
  acquisitionValue,
  totalExpenses,
  tco,
  maintenancesCount,
  locale,
  t,
}: Props) {
  return (
    <StatCardsGrid skeletonCount={4}>
      <StatCard
        icon={Coins}
        label={t("inventories.detail.kpi.acquisition_value")}
        value={`$${formatInventoryNumber(acquisitionValue, locale)}`}
        valueClassName="text-2xl"
        note={
          attr.acquisition_date
            ? t("inventories.detail.kpi.purchased_on", {
                date: formatInventoryDate(attr.acquisition_date, locale),
              })
            : t("inventories.detail.kpi.no_date_recorded")
        }
      />
      <StatCard
        icon={DollarSign}
        label={t("inventories.detail.kpi.maintenance_expenses")}
        value={`$${formatInventoryNumber(totalExpenses, locale)}`}
        tone="positive"
        valueClassName="text-2xl"
        note={
          maintenancesCount === 1
            ? t("inventories.detail.kpi.interventions_recorded_one", { count: maintenancesCount })
            : t("inventories.detail.kpi.interventions_recorded_other", { count: maintenancesCount })
        }
      />
      <StatCard
        icon={Sparkles}
        label={t("inventories.detail.kpi.tco")}
        value={`$${formatInventoryNumber(tco, locale)}`}
        valueClassName="text-2xl"
        note={t("inventories.detail.kpi.tco_subtitle")}
      />
      <StatCard
        icon={Wrench}
        label={t("inventories.detail.kpi.next_maintenance")}
        value={
          attr.next_maintenance_at
            ? formatInventoryDate(attr.next_maintenance_at, locale)
            : t("inventories.detail.kpi.not_scheduled")
        }
        valueClassName="text-2xl"
        note={
          attr.requires_maintenance
            ? t("inventories.detail.kpi.frequency_days", { days: attr.maintenance_frequency_days || 0 })
            : t("inventories.detail.kpi.not_periodic")
        }
      />
    </StatCardsGrid>
  )
}
