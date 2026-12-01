"use client"

import { useMemo } from "react"
import { TrendingUp, TrendingDown } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import type { ChartConfig } from "@/components/ui/chart"
import { useTranslation } from "@/context/i18n-context"
import {
  type IncomeTrendChartProps,
  formatMonthShort,
  formatMonthLong,
  calculateTrend,
} from "./income-trend-helpers"
import { IncomeTrendChartInner } from "./income-trend-chart-inner"

export function IncomeTrendChart({
  data,
  isLoading,
  months = 6,
  title,
  description,
}: IncomeTrendChartProps) {
  const { t, locale } = useTranslation()
  const resolvedTitle = title ?? t("incomes.charts.trend.title")

  const chartConfig = useMemo(
    () => ({
      total: { label: t("incomes.charts.trend.series_incomes"), color: "hsl(var(--chart-1))" },
      count: { label: t("incomes.charts.trend.series_count"), color: "hsl(var(--chart-2))" },
    }) satisfies ChartConfig,
    [t]
  )

  const formattedData = useMemo(
    () =>
      data.map((item) => ({
        month: formatMonthShort(item.year, item.month, locale),
        month_name: formatMonthLong(item.year, item.month, locale),
        total: item.total,
        count: item.count,
        avg_amount: item.avg_amount,
      })),
    [data, locale]
  )

  const trend = useMemo(() => calculateTrend(formattedData), [formattedData])
  const chartDescription = description ?? (formattedData.length > 0 ? `${formattedData[0].month_name} - ${formattedData[formattedData.length - 1].month_name}` : "")

  if (isLoading || data.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>{resolvedTitle}</CardTitle><CardDescription>{chartDescription}</CardDescription></CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div role="status" aria-live="polite" className="text-muted-foreground">
            {isLoading ? t("incomes.charts.loading") : t("incomes.charts.no_data")}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader><CardTitle>{resolvedTitle}</CardTitle><CardDescription>{chartDescription}</CardDescription></CardHeader>
      <CardContent>
        <IncomeTrendChartInner chartConfig={chartConfig} formattedData={formattedData} locale={locale} t={t} />
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          {trend.direction === "up" ? (
            <>{t("incomes.charts.trend.growth", { percentage: trend.percentage })}<TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" aria-hidden="true" /></>
          ) : trend.direction === "down" ? (
            <>{t("incomes.charts.trend.decline", { percentage: trend.percentage })}<TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" aria-hidden="true" /></>
          ) : (
            <>{t("incomes.charts.trend.no_change")}</>
          )}
        </div>
        <div className="text-muted-foreground leading-none">{t("incomes.charts.trend.footer_subtitle", { months })}</div>
      </CardFooter>
    </Card>
  )
}
