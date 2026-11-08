import { Pie, PieChart, Cell, Legend } from "recharts"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { Category } from "../../types/stats"
import { COLORS, formatCurrency } from "./income-category-chart-helpers"

interface IncomeCategoryChartPieProps {
  data: Category[]
  totalAmount: number
  locale: string
}

export function IncomeCategoryChartPie({ data, totalAmount, locale }: IncomeCategoryChartPieProps) {
  const chartConfig = data.reduce((acc, item, index) => {
    acc[item.category_name] = {
      label: item.category_name,
      color: item.category_color || COLORS[index % COLORS.length],
    }
    return acc
  }, {} as ChartConfig)

  return (
    <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[300px]">
      <PieChart accessibilityLayer>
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
          dataKey="total"
          nameKey="category_name"
          cx="50%"
          cy="50%"
          outerRadius={80}
          label={(entry) => `${(entry as unknown as Category).percentage.toFixed(1)}%`}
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

