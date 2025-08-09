"use client"

import {Area, AreaChart, CartesianGrid, Line, LineChart, XAxis} from "recharts"
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {IncomeVsExpenses} from "@/types/statistics";
import {TrendingDown, TrendingUp} from "lucide-react";

interface Props {
  incomeVsExpenses: IncomeVsExpenses
}

const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
]

export function IncomeExpensesChart({incomeVsExpenses}: Props) {

  const chartConfig = {
    incomes: {
      label: "Ingresos",
      color: "#2563eb",
    },
    expenses: {
      label: "Gastos",
      color: "#fb2c36",
    },
  } satisfies ChartConfig

  return (
    <ChartContainer config={chartConfig}>
      <AreaChart
        accessibilityLayer
        data={incomeVsExpenses.tooltipData}
        margin={{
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
          tickFormatter={(value) => value.slice(0, 3)}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="line" />}
        />
        <Area
          dataKey="incomes"
          type="natural"
          fill="var(--color-mobile)"
          fillOpacity={0.4}
          stroke="var(--color-mobile)"
          stackId="a"
        />
        <Area
          dataKey="expenses"
          type="natural"
          fill="var(--color-desktop)"
          fillOpacity={0.4}
          stroke="var(--color-desktop)"
          stackId="a"
        />
        <ChartLegend content={<ChartLegendContent />} />
      </AreaChart>
    </ChartContainer>
  )
}

export default IncomeExpensesChart
