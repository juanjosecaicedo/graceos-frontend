"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { useTranslation } from "@/context/i18n-context";
import type { DailyVerseChurchStatsRow } from "../../types";

export function ChurchViewsChartCard({ byChurch }: { byChurch: DailyVerseChurchStatsRow[] }) {
  const { t } = useTranslation();
  const topChurches = useMemo(() => byChurch.slice(0, 10), [byChurch]);

  const chartConfig = useMemo<ChartConfig>(
    () => ({
      unique_viewers: {
        label: t("daily_verse.stats.unique_viewers"),
        color: "var(--chart-4)",
      },
      total_opens: {
        label: t("daily_verse.stats.total_opens"),
        color: "var(--chart-2)",
      },
    }),
    [t],
  );

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">
          {t("daily_verse.stats.by_church_chart")}
        </CardTitle>
        <CardDescription>
          {t("daily_verse.stats.top_churches_hint", { count: topChurches.length })}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pt-2">
        <ChartContainer config={chartConfig} className="h-72 w-full">
          <BarChart data={topChurches} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="church_name"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value: string) =>
                value.length > 14 ? `${value.slice(0, 13)}…` : value
              }
            />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={36} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar
              dataKey="unique_viewers"
              fill="var(--color-unique_viewers)"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="total_opens"
              fill="var(--color-total_opens)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
