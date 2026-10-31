"use client";

import { useMemo } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Trend } from "../../types/stats";
import { useTranslation } from "@/context/i18n-context";

interface MonthlyData {
  month: string;
  month_name: string;
  total: number;
  count: number;
  avg_amount: number;
}

interface IncomeTrendChartProps {
  churchIds?: number[];
  data: Trend[];
  isLoading: boolean;
  months?: number;
  title?: string;
  description?: string;
}

const formatCurrency = (value: number, locale: string) => {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const formatMonthShort = (year: number, month: number, locale: string) => {
  const date = new Date(year, month - 1, 1);
  const shortMonth = new Intl.DateTimeFormat(
    locale === "en" ? "en-US" : "es-ES",
    { month: "short" },
  )
    .format(date)
    .replace(/\.$/, "");
  return `${shortMonth.charAt(0).toUpperCase()}${shortMonth.slice(1)} ${year}`;
};

const formatMonthLong = (year: number, month: number, locale: string) => {
  const date = new Date(year, month - 1, 1);
  const longMonth = new Intl.DateTimeFormat(
    locale === "en" ? "en-US" : "es-ES",
    { month: "long", year: "numeric" },
  ).format(date);
  return `${longMonth.charAt(0).toUpperCase()}${longMonth.slice(1)}`;
};

const calculateTrend = (data: MonthlyData[]) => {
  if (data.length < 2) return { percentage: 0, direction: "neutral" as const };

  const lastMonth = Number(data[data.length - 1].total);
  const previousMonth = Number(data[data.length - 2].total);

  if (previousMonth === 0)
    return { percentage: 0, direction: "neutral" as const };

  const percentage = ((lastMonth - previousMonth) / previousMonth) * 100;
  const direction = percentage >= 0 ? ("up" as const) : ("down" as const);

  return {
    percentage: Math.abs(Math.round(percentage * 100) / 100),
    direction,
  };
};

export function IncomeTrendChart({
  data,
  isLoading,
  months = 6,
  title,
  description,
}: IncomeTrendChartProps) {
  const { t, locale } = useTranslation();
  const resolvedTitle = title ?? t("incomes.charts.trend.title");

  const chartConfig = useMemo(
    () =>
      ({
        total: {
          label: t("incomes.charts.trend.series_incomes"),
          color: "hsl(var(--chart-1))",
        },
        count: {
          label: t("incomes.charts.trend.series_count"),
          color: "hsl(var(--chart-2))",
        },
      }) satisfies ChartConfig,
    [t],
  );

  const formattedData = useMemo(
    () =>
      data.map((item) => ({
        month: formatMonthShort(item.year, item.month, locale),
        month_name: formatMonthLong(item.year, item.month, locale),
        total: item.total,
        count: item.count,
        avg_amount: item.avg_amount,
      })),
    [data, locale],
  );

  const trend = useMemo(() => calculateTrend(formattedData), [formattedData]);

  const chartDescription =
    description ??
    (formattedData.length > 0
      ? `${formattedData[0].month_name} - ${formattedData[formattedData.length - 1].month_name}`
      : "");

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{resolvedTitle}</CardTitle>
          <CardDescription>{chartDescription}</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div
            role="status"
            aria-live="polite"
            className="text-muted-foreground"
          >
            {t("incomes.charts.loading")}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{resolvedTitle}</CardTitle>
          <CardDescription>{chartDescription}</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="text-muted-foreground">
            {t("incomes.charts.no_data")}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{resolvedTitle}</CardTitle>
        <CardDescription>{chartDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <LineChart
            accessibilityLayer
            data={formattedData}
            margin={{
              top: 20,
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
              tickFormatter={(value) => value}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => {
                if (value >= 1000000) {
                  return `$${(value / 1000000).toFixed(1)}M`;
                } else if (value >= 1000) {
                  return `$${(value / 1000).toFixed(0)}K`;
                }
                return `$${value}`;
              }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(_, payload) => {
                    if (payload && payload[0]) {
                      return payload[0].payload.month;
                    }
                    return "";
                  }}
                  formatter={(value, name) => {
                    if (name === "total") {
                      return [
                        formatCurrency(Number(value), locale),
                        t("incomes.charts.trend.series_incomes"),
                      ];
                    }
                    return [value, name];
                  }}
                />
              }
            />
            <Line
              dataKey="total"
              type="monotone"
              stroke="var(--color-total)"
              strokeWidth={2}
              dot={{
                fill: "var(--color-total)",
              }}
              activeDot={{
                r: 6,
              }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          {trend.direction === "up" ? (
            <>
              {t("incomes.charts.trend.growth", {
                percentage: trend.percentage,
              })}
              <TrendingUp
                className="h-4 w-4 text-green-600 dark:text-green-400"
                aria-hidden="true"
              />
            </>
          ) : trend.direction === "down" ? (
            <>
              {t("incomes.charts.trend.decline", {
                percentage: trend.percentage,
              })}
              <TrendingDown
                className="h-4 w-4 text-red-600 dark:text-red-400"
                aria-hidden="true"
              />
            </>
          ) : (
            <>{t("incomes.charts.trend.no_change")}</>
          )}
        </div>
        <div className="text-muted-foreground leading-none">
          {t("incomes.charts.trend.footer_subtitle", { months })}
        </div>
      </CardFooter>
    </Card>
  );
}
