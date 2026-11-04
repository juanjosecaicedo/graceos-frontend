'use client'

import { TrendingUp, TrendingDown } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { useTranslation } from "@/context/i18n-context"
import { Trend } from "../../types/stats"

interface MonthlyData {
  month: string
  month_name: string
  total: number
  count: number
  avg_amount: number
}

interface ExpenseTrendChartProps {
  churchIds?: number[]
  data: Trend[]
  isLoading?: boolean
  months?: number
  title?: string
  description?: string
}

const chartConfig = {
  total: {
    label: "Gastos",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

const MONTH_ABBRS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

const calculateTrend = (data: MonthlyData[]) => {
  if (data.length < 2) return { percentage: 0, direction: 'neutral' as const }

  const lastMonth = Number(data[data.length - 1].total)
  const previousMonth = Number(data[data.length - 2].total)

  if (previousMonth === 0) return { percentage: 0, direction: 'neutral' as const }

  const percentage = ((lastMonth - previousMonth) / previousMonth) * 100
  const direction = percentage >= 0 ? 'up' as const : 'down' as const

  return {
    percentage: Math.abs(Math.round(percentage * 100) / 100),
    direction
  }
}

export function ExpenseTrendChart({
  churchIds: _churchIds,
  data,
  isLoading,
  months = 6,
  title,
  description,
}: ExpenseTrendChartProps) {
  const { t } = useTranslation()

  const formattedData = data.map((item) => ({
    month: `${MONTH_ABBRS[item.month - 1]} ${item.year}`,
    month_name: item.month_name,
    total: item.total,
    count: item.count,
    avg_amount: item.avg_amount,
  }))

  const trend = calculateTrend(formattedData)
  const chartTitle = title || t("expenses.stats.trend_title")

  const chartDescription = description || (() => {
    if (data.length === 0) return ''
    return `${data[0].month_name} - ${data[data.length - 1].month_name}`
  })()

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{chartTitle}</CardTitle>
          <CardDescription>{chartDescription}</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="text-muted-foreground">
            {t("expenses.stats.loading_data")}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{chartTitle}</CardTitle>
          <CardDescription>{chartDescription}</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="text-muted-foreground">
            {t("expenses.stats.no_data")}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{chartTitle}</CardTitle>
        <CardDescription>{chartDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <LineChart
            accessibilityLayer
            data={formattedData}
            margin={{
              top: 20,
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => {
                if (value >= 1000000) {
                  return `$${(value / 1000000).toFixed(1)}M`
                } else if (value >= 1000) {
                  return `$${(value / 1000).toFixed(0)}K`
                }
                return `$${value}`
              }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(_, payload) => {
                    if (payload && payload[0]) {
                      return payload[0].payload.month
                    }
                    return ''
                  }}
                  formatter={(value, name) => {
                    if (name === 'total') {
                      return [formatCurrency(Number(value)), t("expenses.stats.chart_label")]
                    }
                    return [value, name]
                  }}
                />
              }
            />
            <Line
              dataKey="total"
              type="monotone"
              stroke="var(--color-total)"
              strokeWidth={2}
              dot={{
                fill: "var(--color-total)",
              }}
              activeDot={{
                r: 6,
              }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          {trend.direction === 'up' ? (
            <>
              {t("expenses.stats.trend_increase", { percentage: trend.percentage })}{' '}
              <TrendingUp className="h-4 w-4 text-red-500" />
            </>
          ) : trend.direction === 'down' ? (
            <>
              {t("expenses.stats.trend_decrease", { percentage: trend.percentage })}{' '}
              <TrendingDown className="h-4 w-4 text-green-500" />
            </>
          ) : (
            <>{t("expenses.stats.trend_flat")}</>
          )}
        </div>
        <div className="text-muted-foreground leading-none">
          {t("expenses.stats.trend_summary", { months }) || `Mostrando gastos totales de los últimos ${months} meses`}
        </div>
      </CardFooter>
    </Card>
  )
}