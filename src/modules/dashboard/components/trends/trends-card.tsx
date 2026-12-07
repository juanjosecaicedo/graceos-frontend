"use client"

import { useState } from "react"
import type { DateRange } from "react-day-picker"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/context/auth-context"
import { useSettings } from "@/context/settings-context"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"
import { useTrend } from "../../hooks/useTrend"
import type { Period, TrendMetric } from "../../types/period"
import { Segmented } from "../segmented"
import { TrendChart } from "./trend-chart"
import { TrendLegend } from "./trend-legend"
import { TrendStats } from "./trend-stats"

interface Props {
  period: Period
  range?: DateRange
  churchId?: number
  churchName: string
}

export function TrendsCard({ period, range, churchId, churchName }: Props) {
  const { t } = useTranslation()
  const { hasPermission } = useAuth()
  const { get } = useSettings()
  const [metric, setMetric] = useState<TrendMetric>("attendance")
  const { points, isLoading, isPartial } = useTrend(metric, period, churchId, range)
  const finance = get<string>("enable_income_widget") === "true" && hasPermission(PERMISSIONS.INCOMES.VIEW)
  const metrics = (["attendance", "membership", "finance", "events"] as const).filter((m) => m !== "finance" || finance)
  const partial = isPartial && points.length ? ` (${t("dashboard.trends.in_progress", { month: points[points.length - 1].label })})` : ""

  return (
    <section className="flex min-w-0 flex-[2_1_560px] flex-col gap-4 rounded-[14px] border bg-card p-5 max-sm:basis-full">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">{t("dashboard.trends.title")}</h2>
          <p className="text-xs text-muted-foreground">
            {t(`dashboard.trends.metrics.${metric}`)} · {churchName}{partial}
          </p>
        </div>
        <Segmented ghost label={t("dashboard.trends.title")} value={metric} onChange={setMetric}
          options={metrics.map((value) => ({ value, label: t(`dashboard.trends.metrics.${value}`) }))} />
      </div>
      {isLoading ? (
        <Skeleton className="h-[320px] w-full rounded-xl" />
      ) : points.length === 0 ? (
        <p className="grid h-[320px] place-items-center text-[13px] text-muted-foreground">{t("dashboard.trends.empty")}</p>
      ) : (
        <>
          <TrendStats metric={metric} points={points} />
          <TrendChart metric={metric} points={points} />
          <TrendLegend metric={metric} />
        </>
      )}
    </section>
  )
}
