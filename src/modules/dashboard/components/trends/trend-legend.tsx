import { useTranslation } from "@/context/i18n-context"
import type { TrendMetric } from "../../types/period"
import { TREND_SERIES } from "../../utils/trend-series"

export function TrendLegend({ metric }: { metric: TrendMetric }) {
  const { t } = useTranslation()

  return (
    <ul className="flex flex-wrap gap-4 text-xs text-muted-foreground">
      {TREND_SERIES[metric].map((series) => (
        <li key={series.key} className="flex items-center gap-1.5">
          <span className="w-4 border-t-2" style={{ borderColor: series.color, borderStyle: series.dashed ? "dashed" : "solid" }} />
          {t(`dashboard.trends.series.${series.key}`)}
        </li>
      ))}
    </ul>
  )
}
