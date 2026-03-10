"use client"

import { TrendingUp } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { EventsChartData } from "@/types/statistics"

interface Props {
  eventsByMonthChart: EventsChartData
}

const chartConfig = {
  events: {
    label: "Eventos",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

export function EventsChart({ eventsByMonthChart }: Props) {
  const { chartData, summary } = eventsByMonthChart

  return (
    <div className="w-full flex flex-col h-full">
      <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
        <BarChart accessibilityLayer data={chartData}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="month"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tickFormatter={(value) => value.slice(0, 3)}
          />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Bar dataKey="events" fill="var(--color-events)" radius={8} />
        </BarChart>
      </ChartContainer>

      <div className="mt-4 pt-4 border-t border-dashed flex flex-col gap-2">
        <div className="flex gap-2 leading-none font-semibold text-foreground items-center text-sm">
          <span>Mes más activo: {summary.mostActiveMonth}</span>
          {summary.totalEvents > 0 && <TrendingUp className="h-4 w-4 text-green-600" />}
        </div>
        <div className="leading-none text-muted-foreground text-xs">
          Total de {summary.totalEvents} eventos en el año {summary.year}
        </div>
      </div>
    </div>
  )
}

export default EventsChart
