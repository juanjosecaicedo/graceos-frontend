"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { useTranslation } from "@/context/i18n-context";
import { AreaChartData } from "@/types/statistics";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ShadcnAreaChartProps {
  chart: AreaChartData;
  className?: string;
  showCard?: boolean;
  aspectRatio?: string;
}

export function ShadcnAreaChart({
  chart,
  className,
  showCard = true,
}: ShadcnAreaChartProps) {
  const { t, locale } = useTranslation();
  const numberLocale = locale === "en" ? "en-US" : "es-CO";

  // Convert backend chart_config into shadcn ChartConfig
  const chartConfig = React.useMemo<ChartConfig>(() => {
    const config: ChartConfig = {};
    Object.entries(chart.chart_config || {}).forEach(([key, conf]) => {
      config[key] = {
        label: conf.label,
        color: conf.color,
      };
    });
    return config;
  }, [chart.chart_config]);

  const seriesKeys = React.useMemo(() => {
    return Object.keys(chart.chart_config || {});
  }, [chart.chart_config]);

  const isGrowthPositive = (chart.summary?.growth_percentage ?? 0) >= 0;

  const content = (
    <div className="w-full flex flex-col gap-4">
      {/* Metric Highlights */}
      {chart.summary && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/30 p-3 rounded-xl border border-border/50 text-xs">
          <div className="flex items-center gap-4 flex-wrap">
            <div>
              <span className="text-muted-foreground block text-[11px]">
                {t("dashboard.charts.area.cumulative_total")}
              </span>
              <span className="font-semibold text-sm text-foreground">
                {typeof chart.summary.total === "number"
                  ? chart.summary.total.toLocaleString(numberLocale)
                  : chart.summary.total}
              </span>
            </div>
            <div className="h-6 w-px bg-border/60" />
            <div>
              <span className="text-muted-foreground block text-[11px]">
                {t("dashboard.charts.area.average")}
              </span>
              <span className="font-semibold text-sm text-foreground">
                {typeof chart.summary.average === "number"
                  ? chart.summary.average.toLocaleString(numberLocale)
                  : chart.summary.average}
              </span>
            </div>
            {chart.summary.peak?.value > 0 && (
              <>
                <div className="h-6 w-px bg-border/60" />
                <div>
                  <span className="text-muted-foreground block text-[11px]">
                    {t("dashboard.charts.area.peak")}
                  </span>
                  <span className="font-semibold text-sm text-foreground">
                    {chart.summary.peak.value.toLocaleString(numberLocale)}{" "}
                    <span className="text-[10px] text-muted-foreground font-normal">
                      ({chart.summary.peak.date})
                    </span>
                  </span>
                </div>
              </>
            )}
          </div>

          <Badge
            variant="secondary"
            className={cn(
              "gap-1 text-[11px] font-medium px-2 py-0.5",
              isGrowthPositive
                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
                : "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20"
            )}
          >
            {isGrowthPositive ? (
              <TrendingUp className="size-3" />
            ) : (
              <TrendingDown className="size-3" />
            )}
            <span>{chart.summary.growth_percentage}%</span>
          </Badge>
        </div>
      )}

      {/* Chart Canvas */}
      <ChartContainer
        config={chartConfig}
        className={cn("aspect-auto h-[260px] sm:h-[300px] w-full", className)}
      >
        <AreaChart
          accessibilityLayer
          data={chart.chart_data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            {seriesKeys.map((key) => (
              <linearGradient
                key={key}
                id={`fill-${chart.key}-${key}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor={`var(--color-${key})`}
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor={`var(--color-${key})`}
                  stopOpacity={0.05}
                />
              </linearGradient>
            ))}
          </defs>

          <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.35} />

          <XAxis
            dataKey="period"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={20}
            className="text-[11px]"
          />

          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={6}
            className="text-[11px]"
            tickFormatter={(value) => {
              if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
              if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
              return value;
            }}
          />

          <ChartTooltip
            cursor={{ stroke: "hsl(var(--muted-foreground))", strokeWidth: 1, strokeDasharray: "4 4" }}
            content={
              <ChartTooltipContent
                indicator="dot"
                labelFormatter={(value) => String(value)}
              />
            }
          />

          <ChartLegend content={<ChartLegendContent />} />

          {seriesKeys.map((key) => (
            <Area
              key={key}
              dataKey={key}
              type={chart.subtype === "step" ? "stepAfter" : "natural"}
              fill={`url(#fill-${chart.key}-${key})`}
              fillOpacity={0.4}
              stroke={`var(--color-${key})`}
              strokeWidth={2}
              stackId={chart.subtype === "stacked" ? "a" : undefined}
            />
          ))}
        </AreaChart>
      </ChartContainer>
    </div>
  );

  if (!showCard) {
    return content;
  }

  return (
    <Card className="border-border/60 shadow-xs overflow-hidden">
      <CardHeader className="border-b bg-muted/15 pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold tracking-tight flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              {chart.title}
            </CardTitle>
            <CardDescription className="text-xs">
              {chart.description}
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {chart.subtype} area
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-4">{content}</CardContent>
    </Card>
  );
}

export default ShadcnAreaChart;
