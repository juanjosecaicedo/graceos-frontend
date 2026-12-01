"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IncomeVsExpenses } from "@/types/statistics";

import { useTranslation } from "@/context/i18n-context";

interface Props {
  incomeVsExpenses: IncomeVsExpenses;
}

export function IncomeExpensesChart({ incomeVsExpenses }: Props) {
  const { t } = useTranslation();
  const [timeRange, setTimeRange] = React.useState("full");

  const chartConfig = {
    incomes: {
      label: t("dashboard.charts.incomes"),
      color: "#10b981",
    },
    expenses: {
      label: t("dashboard.charts.expenses"),
      color: "#ef4444",
    },
  } satisfies ChartConfig;

  const data = React.useMemo(() => {
    return incomeVsExpenses?.tooltip_data.map((stat) => ({
      month: stat.month,
      incomes: stat.incomes,
      expenses: stat.expenses,
    }));
  }, [incomeVsExpenses]);

  const filteredData = React.useMemo(() => {
    if (timeRange === "full") return data;
    const months = parseInt(timeRange);
    return data.slice(-months);
  }, [data, timeRange]);

  return (
    <Card className="border-none shadow-none p-0 h-full flex flex-col justify-between">
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row px-0">
        <div className="grid flex-1 gap-1">
          <CardTitle>{t("dashboard.charts.income_expenses_title")}</CardTitle>
          <CardDescription>
            {t("dashboard.charts.income_expenses_description")}
          </CardDescription>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger
            className="w-[160px] rounded-lg sm:ml-auto"
            aria-label="Select a value"
          >
            <SelectValue placeholder={t("dashboard.charts.period")} />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="full" className="rounded-lg">
              {t("dashboard.charts.full_year")}
            </SelectItem>
            <SelectItem value="6" className="rounded-lg">
              {t("dashboard.charts.last_6_months")}
            </SelectItem>
            <SelectItem value="3" className="rounded-lg">
              {t("dashboard.charts.last_3_months")}
            </SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="p-0">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="fillIncomes" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-incomes)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-incomes)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillExpenses" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-expenses)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-expenses)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => value}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="expenses"
              type="natural"
              fill="url(#fillExpenses)"
              stroke="var(--color-expenses)"
              stackId="a"
            />
            <Area
              dataKey="incomes"
              type="natural"
              fill="url(#fillIncomes)"
              stroke="var(--color-incomes)"
              stackId="a"
            />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export default IncomeExpensesChart;
