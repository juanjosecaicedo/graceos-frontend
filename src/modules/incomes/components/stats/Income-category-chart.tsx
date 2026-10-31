"use client";

import { Pie, PieChart, Cell, Legend } from "recharts";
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
import { Category } from "../../types/stats";
import { useTranslation } from "@/context/i18n-context";

interface IncomeCategoryChartProps {
  churchIds?: number[];
  data: Category[];
  isLoading: boolean;
  title?: string;
  description?: string;
  filters?: {
    startDate?: Date;
    endDate?: Date;
  };
}

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

const formatCurrency = (value: number, locale: string) => {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export function IncomeCategoryChart({
  data,
  isLoading,
  title,
  description,
}: IncomeCategoryChartProps) {
  const { t, locale } = useTranslation();
  const resolvedTitle = title ?? t("incomes.charts.category.title");
  const resolvedDescription =
    description ?? t("incomes.charts.category.description");

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{resolvedTitle}</CardTitle>
          <CardDescription>{resolvedDescription}</CardDescription>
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
          <CardDescription>{resolvedDescription}</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="text-muted-foreground">
            {t("incomes.charts.no_data")}
          </div>
        </CardContent>
      </Card>
    );
  }

  const totalAmount = data.reduce((sum, item) => sum + item.total, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{resolvedTitle}</CardTitle>
        <CardDescription>{resolvedDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer
          config={data.reduce((acc, item, index) => {
            acc[item.category_name] = {
              label: item.category_name,
              color: item.category_color || COLORS[index % COLORS.length],
            };
            return acc;
          }, {} as ChartConfig)}
          className="mx-auto aspect-square max-h-[300px]"
        >
          <PieChart accessibilityLayer>
            <ChartTooltip
              content={
                <ChartTooltipContent
                  hideLabel
                  formatter={(value, name) => (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{name}:</span>
                      <span className="font-bold">
                        {formatCurrency(Number(value), locale)}
                      </span>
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
              label={(entry) =>
                `${(entry as unknown as Category).percentage.toFixed(1)}%`
              }
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.category_color || COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Legend />
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          {t("incomes.charts.category.total", {
            amount: formatCurrency(totalAmount, locale),
          })}
        </div>
        <div className="text-muted-foreground leading-none">
          {t(
            data.length === 1
              ? "incomes.charts.category.active_singular"
              : "incomes.charts.category.active_plural",
            { count: data.length },
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
