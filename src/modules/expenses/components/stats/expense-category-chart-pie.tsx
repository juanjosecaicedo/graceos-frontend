import { Pie, PieChart, Cell, Legend } from "recharts"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { CategoryData } from "../../types/stats"
import { COLORS, formatCurrency } from "./expense-category-chart-helpers"

interface ExpenseCategoryChartPieProps {
  data: CategoryData[]
  totalAmount: number
  locale: string
}

export function ExpenseCategoryChartPie({ data, totalAmount, locale }: ExpenseCategoryChartPieProps) {
  const chartConfig = data.reduce((acc, item, index) => {
    acc[item.category_name] = {
      label: item.category_name,
      color: item.category_color || COLORS[index % COLORS.length],
    }
    return acc
  }, {} as ChartConfig)

  return (
    <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[300px]">
      <PieChart>
        <ChartTooltip
          content={
            <ChartTooltipContent
              hideLabel
              formatter={(value, name) => (
                <div className="flex items-center gap-2">
                  <span className="font-medium">{name}:</span>
                  <span className="font-bold">{formatCurrency(Number(value), locale)}</span>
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
            <Cell key={`cell-${index}`} fill={entry.category_color || COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Legend />
      </PieChart>
    </ChartContainer>
  )
}

