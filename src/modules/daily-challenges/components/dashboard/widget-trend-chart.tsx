"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeSummary } from "../../types";

/** Distinct participants per day over the last 7 days. */
export function WidgetTrendChart({ trend }: { trend: DailyChallengeSummary["trend"] }) {
  const { t, locale } = useTranslation();
  const config = {
    participants: { label: t("daily_challenges.widget.participants"), color: "var(--primary)" },
  } satisfies ChartConfig;

  const data = trend.map((day) => ({
    ...day,
    label: new Date(`${day.date}T12:00:00`).toLocaleDateString(locale, { weekday: "short", day: "numeric" }),
  }));

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{t("daily_challenges.widget.trend_title")}</span>
      <ChartContainer config={config} className="h-[180px] w-full">
        <BarChart accessibilityLayer data={data} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} fontSize={11} />
          <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
          <Bar dataKey="participants" fill="var(--color-participants)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
