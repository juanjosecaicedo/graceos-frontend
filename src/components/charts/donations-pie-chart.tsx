"use client"

import { Pie, PieChart } from "recharts"
import { DonationTypes } from "@/types/statistics"

import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

import { useTranslation } from "@/context/i18n-context"

interface Props {
  donationTypes: DonationTypes
}

export function DonationsPieChart({ donationTypes }: Props) {
  const { t } = useTranslation()

  // Manejo de estado sin datos
  if (!donationTypes || !donationTypes.tooltip_data || donationTypes.tooltip_data.length === 0) {
    return (
      <div className="flex h-[300px] w-full flex-col items-center justify-center gap-2 text-muted-foreground border-2 border-dashed rounded-xl">
        <p className="text-sm font-medium">{t("dashboard.charts.no_data")}</p>
        <p className="text-xs">{t("dashboard.charts.try_another_filter")}</p>
      </div>
    )
  }

  const chartConfig = donationTypes.legend.reduce((acc, item) => {
    // Usamos el nombre de la categoría como clave para el config
    acc[item.name] = {
      label: item.name,
      color: item.color,
    }
    return acc
  }, {} as ChartConfig)

  return (
    <div className="w-full flex flex-col justify-between h-full">
      <ChartContainer
        config={chartConfig}
        className="mx-auto aspect-square max-h-[250px] w-full"
      >
        <PieChart>
          <ChartTooltip
            content={<ChartTooltipContent nameKey="category" hideLabel />}
          />
          <Pie
            data={donationTypes.tooltip_data}
            dataKey="amount"
            nameKey="category"
            innerRadius={60}
            strokeWidth={5}
          />
        </PieChart>
      </ChartContainer>

      <div className="mt-4">
        <ChartLegend
          content={<ChartLegendContent nameKey="category" />}
          className="flex-wrap gap-x-4 gap-y-2 justify-center text-xs"
        />
      </div>
      
      <div className="mt-4 pt-4 border-t border-dashed flex justify-between text-sm px-2">
        <span className="text-muted-foreground font-medium">{t("dashboard.charts.total_collected")}:</span>
        <span className="font-bold text-foreground">{donationTypes.summary.total}</span>
      </div>
    </div>
  )
}

export default DonationsPieChart
