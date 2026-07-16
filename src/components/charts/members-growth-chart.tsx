"use client"

import { TrendingUp } from "lucide-react"
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { MemberGrowthChartData } from "@/types/statistics"


import { useTranslation } from "@/context/i18n-context"

interface Props {
  memberGrowthChartData: MemberGrowthChartData
}

export function MembersGrowthChart({ memberGrowthChartData }: Props) {
  const { t } = useTranslation()
  const { chart_data, summary } = memberGrowthChartData

  const chartConfig = {
    members: {
      label: t("dashboard.stats.total_members"),
      color: "hsl(var(--chart-2))",
    },
    label: {
      color: "hsl(var(--background))",
    },
  } satisfies ChartConfig

  return (
    <div className="w-full h-full flex flex-col">
      <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
        <BarChart
          accessibilityLayer
          data={chart_data}
          layout="vertical"
          margin={{
            right: 32,
            left: 16
          }}
        >
          <CartesianGrid horizontal={false} />
          <YAxis
            dataKey="month"
            type="category"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tickFormatter={(value) => value.slice(0, 3)}
            hide
          />
          <XAxis dataKey="new_members" type="number" hide />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent indicator="line" />}
          />
          <Bar
            dataKey="new_members"
            layout="vertical"
            fill="var(--color-members)"
            radius={4}
          >
            <LabelList
              dataKey="month"
              position="insideLeft"
              offset={8}
              className="fill-[--color-label] font-medium"
              fontSize={12}
            />
            <LabelList
              dataKey="new_members"
              position="right"
              offset={8}
              className="fill-foreground font-bold"
              fontSize={12}
            />
          </Bar>
        </BarChart>
      </ChartContainer>

      <div className="flex-col items-start gap-2 text-sm mt-4 p-4 border-t bg-muted/10 rounded-b-xl border-dashed">
        <div className="flex gap-2 leading-none font-semibold text-foreground">
          {t("dashboard.charts.growth_of")} {summary.growth_percentage}% <TrendingUp className="h-4 w-4 text-green-600" />
        </div>
        <div className="leading-none text-muted-foreground mt-1">
          {t("dashboard.charts.period_label")}: {summary.period}
        </div>
      </div>
    </div>
  )
}

export default MembersGrowthChart
