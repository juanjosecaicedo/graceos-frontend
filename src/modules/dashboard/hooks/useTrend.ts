import { format, parseISO } from "date-fns"
import type { DateRange } from "react-day-picker"
import { useAreaChart } from "@/hooks/queries/useStatistics"
import type { Period, TrendMetric } from "../types/period"
import { useDateLocale } from "./useClientNow"

const GROUP_BY = { week: "day", month: "month", year: "year" } as const
const PATTERN = { week: "EEE d", month: "MMM", year: "yyyy" } as const

export interface TrendPoint {
  label: string
  [series: string]: string | number
}

export function useTrend(metric: TrendMetric, period: Period, churchId?: number, range?: DateRange) {
  const locale = useDateLocale()
  const custom = Boolean(range?.from && range.to)
  const query = useAreaChart(metric, {
    churchIds: churchId ? String(churchId) : "all",
    ...(custom
      ? { startDate: format(range!.from!, "yyyy-MM-dd"), endDate: format(range!.to!, "yyyy-MM-dd") }
      : { groupBy: GROUP_BY[period] }),
  })
  const chart = query.data?.data

  const points: TrendPoint[] = (chart?.chart_data ?? []).map((point) => {
    const row = point as unknown as Record<string, string | number>
    const date = String(row.date)
    const label = custom
      ? String(row.period)
      : format(parseISO(period === "year" ? `${date}-01-01` : date.length === 7 ? `${date}-01` : date), PATTERN[period], { locale })
    return { ...row, label: label.replace(".", "") }
  })

  return { points, isLoading: query.isLoading, isPartial: Boolean(chart?.meta?.is_partial) }
}
