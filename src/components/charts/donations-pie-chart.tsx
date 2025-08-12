"use client"

import {Pie, PieChart, ResponsiveContainer} from "recharts"
import {DonationTypes} from "@/types/statistics";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
} from "@/components/ui/chart";

const data = [
  {name: "Diezmos", value: 4800, color: "#10B981"},
  {name: "Ofrendas", value: 3200, color: "#3B82F6"},
  {name: "Eventos", value: 1900, color: "#F59E0B"},
  {name: "Otros", value: 600, color: "#EF4444"},
]

interface Props {
  donationTypes: DonationTypes
}

export function DonationsPieChart({donationTypes}: Props) {
  console.log(donationTypes)
  const chartConfig = donationTypes.legend.reduce((acc, item) => {
    const key = item.name;
    acc[key] = {
      label: item.name,
      color: item.color,
    };
    return acc;
  }, {}) satisfies ChartConfig;

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[300px]"
        >
          <PieChart>
            <ChartTooltip formatter={(value) => [`$${value.toLocaleString()}`, "Monto"]}/>
            <Pie data={donationTypes.tooltipData} label dataKey="amount"/>
            <ChartLegend
              content={<ChartLegendContent nameKey="category"/>}
              className="-translate-y-2 flex-wrap gap-2 *:basis-1/4 *:justify-center"
            />
          </PieChart>
        </ChartContainer>
      </ResponsiveContainer>
    </div>
  )
}

export default DonationsPieChart
