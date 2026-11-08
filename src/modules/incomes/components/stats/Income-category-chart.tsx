"use client"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslation } from "@/context/i18n-context"
import { type IncomeCategoryChartProps, formatCurrency } from "./income-category-chart-helpers"
import { IncomeCategoryChartPie } from "./income-category-chart-pie"

export function IncomeCategoryChart({
  data,
  isLoading,
  title,
  description,
}: IncomeCategoryChartProps) {
  const { t, locale } = useTranslation()
  const resolvedTitle = title ?? t("incomes.charts.category.title")
  const resolvedDescription = description ?? t("incomes.charts.category.description")

  if (isLoading || data.length === 0) {
    return (
      <Card>
        <CardHeader><CardTitle>{resolvedTitle}</CardTitle><CardDescription>{resolvedDescription}</CardDescription></CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div role="status" aria-live="polite" className="text-muted-foreground">
            {isLoading ? t("incomes.charts.loading") : t("incomes.charts.no_data")}
          </div>
        </CardContent>
      </Card>
    )
  }

  const totalAmount = data.reduce((sum, item) => sum + item.total, 0)

  return (
    <Card>
      <CardHeader><CardTitle>{resolvedTitle}</CardTitle><CardDescription>{resolvedDescription}</CardDescription></CardHeader>
      <CardContent>
        <IncomeCategoryChartPie data={data} totalAmount={totalAmount} locale={locale} />
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          {t("incomes.charts.category.total", { amount: formatCurrency(totalAmount, locale) })}
        </div>
        <div className="text-muted-foreground leading-none">
          {t(data.length === 1 ? "incomes.charts.category.active_singular" : "incomes.charts.category.active_plural", { count: data.length })}
        </div>
      </CardFooter>
    </Card>
  )
}
