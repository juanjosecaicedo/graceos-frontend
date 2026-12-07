import type { TrendMetric } from "../types/period"

const SECONDARY = "oklch(0.62 0.13 240)"
const PRIMARY = "var(--primary)"

export interface TrendSeries {
  key: string
  color: string
  dashed?: boolean
}

export const TREND_SERIES: Record<TrendMetric, TrendSeries[]> = {
  attendance: [{ key: "members", color: PRIMARY }, { key: "visitors", color: SECONDARY, dashed: true }],
  membership: [{ key: "active", color: PRIMARY }, { key: "new_members", color: SECONDARY, dashed: true }],
  finance: [{ key: "incomes", color: PRIMARY }, { key: "expenses", color: SECONDARY, dashed: true }],
  events: [{ key: "events", color: PRIMARY }],
}

/** Cinco marcas "redondas" desde cero hasta cubrir el máximo. */
export function niceTicks(max: number) {
  const rough = Math.max(max, 4) / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? rough
  return Array.from({ length: 5 }, (_, i) => i * step)
}
