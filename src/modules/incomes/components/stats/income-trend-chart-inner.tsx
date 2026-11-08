import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { MonthlyData } from "./income-trend-helpers"
import { formatCurrency } from "./income-trend-helpers"
import type { TFunction } from "@/context/i18n-context"

interface IncomeTrendChartInnerProps {
  chartConfig: ChartConfig
  formattedData: MonthlyData[]
  locale: string
  t: TFunction
}

export function IncomeTrendChartInner({
  chartConfig,
  formattedData,
  locale,
  t,
}: IncomeTrendChartInnerProps) {
  return (
    <ChartContainer config={chartConfig}>
      <LineChart accessibilityLayer data={formattedData} margin={{ top: 20, left: 12, right: 12 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={(v) => v} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(val) => {
            if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`
            if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`
            return `$${val}`
          }}
        />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              indicator="line"
              labelFormatter={(_, payload) => (payload && payload[0] ? payload[0].payload.month : "")}
              formatter={(value, name) => {
                if (name === "total") return [formatCurrency(Number(value), locale), t("incomes.charts.trend.series_incomes")]
                return [value, name]
              }}
            />
          }
        />
        <Line dataKey="total" type="monotone" stroke="var(--color-total)" strokeWidth={2} dot={{ fill: "var(--color-total)" }} activeDot={{ r: 6 }} />
      </LineChart>
    </ChartContainer>
  )
}

