"use client"

import { Pie, PieChart, Cell, Legend } from "recharts"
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
import { CategoryData } from "../../types/stats"

interface ExpenseCategoryChartProps {
  churchIds?: number[]
  data: CategoryData[]
  isLoading: boolean
  title?: string
  description?: string
  filters?: {
    startDate?: Date
    endDate?: Date
  }
}

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
]

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function ExpenseCategoryChart({
  churchIds: _churchIds,
  data,
  isLoading,
  title,
  description,
  filters: _filters,
}: ExpenseCategoryChartProps) {
  const { t } = useTranslation()
  const chartTitle = title || t("expenses.stats.category_title")
  const chartDescription = description || t("expenses.stats.category_description")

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

  const totalAmount = data.reduce((sum, item) => sum + Number(item.avg_amount), 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{chartTitle}</CardTitle>
        <CardDescription>{chartDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={data.reduce((acc, item, index) => {
            acc[item.category_name] = {
              label: item.category_name,
              color: item.category_color || COLORS[index % COLORS.length],
            }
            return acc
          }, {} as ChartConfig)}
          className="mx-auto aspect-square max-h-[300px]"
        >
          <PieChart>
            <ChartTooltip
              content={
                <ChartTooltipContent
                  hideLabel
                  formatter={(value, name) => (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{name}:</span>
                      <span className="font-bold">{formatCurrency(Number(value))}</span>
                      <span className="text-muted-foreground text-xs">
                        ({((Number(value) / totalAmount) * 100).toFixed(1)}%)
                      </span>
                    </div>
                  )}
                />
              }
            />
            <Pie
              data={data}
              dataKey="avg_amount"
              nameKey="category_name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={(entry) => `${(entry as unknown as CategoryData).percentage.toFixed(1)}%`}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.category_color || COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Legend />
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          {t("expenses.stats.total")}: {formatCurrency(totalAmount)}
        </div>
        <div className="text-muted-foreground leading-none">
          {data.length} {data.length === 1 ? t("expenses.stats.active_category_single") : t("expenses.stats.active_category_plural")}
        </div>
      </CardFooter>
    </Card>
  )
}