import { cn } from "cn"
import { useTranslation } from "@/context/i18n-context"
import { formatCurrency } from "@/lib/helpers"
import type { TrendPoint } from "../../hooks/useTrend"
import type { TrendMetric } from "../../types/period"
import { buildDelta, TONE_CLASS } from "../../utils/delta"
import { TREND_SERIES } from "../../utils/trend-series"

export function TrendStats({ metric, points }: { metric: TrendMetric; points: TrendPoint[] }) {
  const { t, locale } = useTranslation()
  const values = points.map((point) => Number(point[TREND_SERIES[metric][0].key] ?? 0))
  const last = values.at(-1) ?? 0
  const sum = values.reduce((total, value) => total + value, 0)
  const peak = Math.max(0, ...values)
  const format = (value: number) =>
    metric === "finance" ? formatCurrency(value) : value.toLocaleString(locale, { maximumFractionDigits: 1 })
  const delta = buildDelta(last, values.at(-2) ?? 0, locale)
  // La membresía activa es una foto, no se suma entre períodos.
  const isSnapshot = metric === "membership"

  const stats = [
    { label: isSnapshot ? "current" : "total", value: format(isSnapshot ? last : sum) },
    { label: "average", value: format(values.length ? sum / values.length : 0) },
    { label: "peak", value: format(peak), extra: points[values.indexOf(peak)]?.label },
    { label: "last_vs_prev", value: delta.text, className: TONE_CLASS[delta.tone] },
  ]

  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-3">
      {stats.map((stat) => (
        <div key={stat.label}>
          <dt className="text-xs text-muted-foreground">{t(`dashboard.trends.${stat.label}`)}</dt>
          <dd className={cn("text-xl font-semibold tabular-nums", stat.className)}>
            {stat.value}
            {stat.extra && <span className="ml-1 text-xs font-normal text-muted-foreground">· {stat.extra}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
