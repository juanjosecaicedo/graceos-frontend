"use client"

import { useMemo } from "react"
import { TrendingUp, TrendingDown } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import type { ChartConfig } from "@/components/ui/chart"
import { useTranslation } from "@/context/i18n-context"
import {
  type ExpenseTrendChartProps,
  formatMonthShort,
  calculateTrend,
} from "./expense-trend-helpers"
import { ExpenseTrendChartInner } from "./expense-trend-chart-inner"

export function ExpenseTrendChart({
  data,
  isLoading,
  months = 6,
  title,
  description,
}: ExpenseTrendChartProps) {
  const { t, locale } = useTranslation()
  const chartTitle = title || t("expenses.stats.trend_title")

  const chartConfig = useMemo(
    () => ({
      total: { label: t("expenses.stats.chart_label"), color: "hsl(var(--chart-3))" },
    }) satisfies ChartConfig,
    [t]
  )

  const formattedData = useMemo(
    () =>
      data.map((item) => ({
        month: formatMonthShort(item.year, item.month, locale),
        month_name: item.month_name,
        total: item.total,
        count: item.count,
        avg_amount: item.avg_amount,
      })),
    [data, locale]
  )

  const trend = useMemo(() => calculateTrend(formattedData), [formattedData])
  const chartDescription = description || (data.length > 0 ? `${data[0].month_name} - ${data[data.length - 1].month_name}` : "")

  if (isLoading || data.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>{chartTitle}</CardTitle><CardDescription>{chartDescription}</CardDescription></CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="text-muted-foreground">{isLoading ? t("expenses.stats.loading_data") : t("expenses.stats.no_data")}</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader><CardTitle>{chartTitle}</CardTitle><CardDescription>{chartDescription}</CardDescription></CardHeader>
      <CardContent>
        <ExpenseTrendChartInner chartConfig={chartConfig} formattedData={formattedData} locale={locale} t={t} />
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          {trend.direction === "up" ? (
            <>{t("expenses.stats.trend_increase", { percentage: trend.percentage })}{" "}<TrendingUp className="h-4 w-4 text-red-500" /></>
          ) : trend.direction === "down" ? (
            <>{t("expenses.stats.trend_decrease", { percentage: trend.percentage })}{" "}<TrendingDown className="h-4 w-4 text-green-500" /></>
          ) : (
            <>{t("expenses.stats.trend_flat")}</>
          )}
        </div>
        <div className="text-muted-foreground leading-none">{t("expenses.stats.trend_summary", { months })}</div>
      </CardFooter>
    </Card>
  )
}
