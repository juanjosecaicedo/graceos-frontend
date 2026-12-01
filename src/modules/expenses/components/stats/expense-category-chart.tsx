"use client"

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslation } from "@/context/i18n-context"
import { type ExpenseCategoryChartProps, formatCurrency } from "./expense-category-chart-helpers"
import { ExpenseCategoryChartPie } from "./expense-category-chart-pie"

export function ExpenseCategoryChart({
  data,
  isLoading,
  title,
  description,
}: ExpenseCategoryChartProps) {
  const { t, locale } = useTranslation()
  const chartTitle = title || t("expenses.stats.category_title")
  const chartDescription = description || t("expenses.stats.category_description")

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

  const totalAmount = data.reduce((sum, item) => sum + Number(item.avg_amount), 0)

  return (
    <Card>
      <CardHeader><CardTitle>{chartTitle}</CardTitle><CardDescription>{chartDescription}</CardDescription></CardHeader>
      <CardContent>
        <ExpenseCategoryChartPie data={data} totalAmount={totalAmount} locale={locale} />
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          {t("expenses.stats.total")}: {formatCurrency(totalAmount, locale)}
        </div>
        <div className="text-muted-foreground leading-none">
          {data.length} {data.length === 1 ? t("expenses.stats.active_category_single") : t("expenses.stats.active_category_plural")}
        </div>
      </CardFooter>
    </Card>
  )
}
