"use client"

import {Area, AreaChart, CartesianGrid, XAxis} from "recharts"
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {IncomeVsExpenses} from "@/types/statistics";

interface Props {
  incomeVsExpenses: IncomeVsExpenses
}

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

  const currentMonth = new Date().getMonth()
  const data = incomeVsExpenses.tooltipData.map((stat, index) => {
    if (index <= currentMonth) {
      return stat;
    }
    return null;
  }).filter(Boolean)

  return (
    <ChartContainer config={chartConfig}>
      <AreaChart
        accessibilityLayer
        data={data}
        margin={{
          left: 12,
          right: 12,
        }}
      >
        <CartesianGrid vertical={false}/>
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => value.slice(0, 3)}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="line"/>}
        />
        <Area
          dataKey="incomes"
          type="natural"
          fill="#2563eb"
          fillOpacity={0.4}
          stroke="#2563eb"
          stackId="a"
        />
        <Area
          dataKey="expenses"
          type="natural"
          fill="#fb2c36"
          fillOpacity={0.4}
          stroke="#fb2c36"
          stackId="a"
        />
        <ChartLegend content={<ChartLegendContent/>}/>
      </AreaChart>
    </ChartContainer>
  )
}

export default IncomeExpensesChart
