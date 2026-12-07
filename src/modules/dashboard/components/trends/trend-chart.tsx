"use client"

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { useTranslation } from "@/context/i18n-context"
import type { TrendPoint } from "../../hooks/useTrend"
import type { TrendMetric } from "../../types/period"
import { niceTicks, TREND_SERIES } from "../../utils/trend-series"
import { TrendTooltip } from "./trend-tooltip"

const AXIS = { fontSize: 11, fill: "var(--muted-foreground)" }

export function TrendChart({ metric, points }: { metric: TrendMetric; points: TrendPoint[] }) {
  const { t, locale } = useTranslation()
  const series = TREND_SERIES[metric]
  const ticks = niceTicks(Math.max(0, ...points.flatMap((p) => series.map((s) => Number(p[s.key] ?? 0)))))
  const compact = new Intl.NumberFormat(locale, { notation: "compact" })

  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.18} />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="var(--border)" />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tick={AXIS} />
        <YAxis width={44} ticks={ticks} domain={[0, ticks[4]]} tickLine={false} axisLine={false}
          tick={{ ...AXIS, fontFamily: "var(--font-geist-mono, monospace)" }} tickFormatter={(v: number) => compact.format(v)} />
        <Tooltip content={<TrendTooltip format={(v) => v.toLocaleString(locale)} />} />
        {series.map((s) => (
          <Area key={s.key} type="linear" dataKey={s.key} name={t(`dashboard.trends.series.${s.key}`)}
            stroke={s.color} strokeWidth={2} strokeDasharray={s.dashed ? "5 4" : undefined}
            fill={s.dashed ? "none" : "url(#trend-fill)"} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  )
}
