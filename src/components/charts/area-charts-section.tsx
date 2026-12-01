"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Users,
  DollarSign,
  UserPlus,
  HeartHandshake,
  Calendar,
  BookOpen,
  CalendarCheck,
  Gift,
  HandHeart,
  Boxes,
  Activity,
  Layers,
  LayoutGrid,
} from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useAreaCharts } from "@/hooks/queries/useStatistics";
import { ShadcnAreaChart } from "./shadcn-area-chart";
import { cn } from "@/lib/utils";

interface AreaChartsSectionProps {
  church?: number | string;
  startDate?: string;
  endDate?: string;
}

const CHART_TABS = [
  { key: "attendance_trend", icon: Users, i18nKey: "attendance" },
  { key: "financial_flow", icon: DollarSign, i18nKey: "financial_flow" },
  { key: "member_growth", icon: UserPlus, i18nKey: "member_growth" },
  {
    key: "visitor_conversion",
    icon: HeartHandshake,
    i18nKey: "visitor_conversion",
  },
  { key: "pastoral_care", icon: CalendarCheck, i18nKey: "pastoral_care" },
  {
    key: "discipleship_pipeline",
    icon: BookOpen,
    i18nKey: "discipleship_pipeline",
  },
  { key: "event_performance", icon: Calendar, i18nKey: "event_performance" },
  { key: "donation_trends", icon: Gift, i18nKey: "donation_trends" },
  { key: "volunteer_coverage", icon: HandHeart, i18nKey: "volunteer_coverage" },
  { key: "inventory_valuation", icon: Boxes, i18nKey: "inventory_valuation" },
] as const;

export function AreaChartsSection({
  church,
  startDate,
  endDate,
}: AreaChartsSectionProps) {
  const { t } = useTranslation();
  const [activeChartKey, setActiveChartKey] =
    React.useState<string>("attendance_trend");
  const [groupBy, setGroupBy] = React.useState<
    "day" | "week" | "month" | "year" | undefined
  >(undefined);
  const [viewMode, setViewMode] = React.useState<"focused" | "grid">("focused");

  const { data: response, isLoading } = useAreaCharts({
    churchIds: church ? String(church) : undefined,
    startDate,
    endDate,
    groupBy,
  });

  const areaCharts = response?.data;
  const currentChart = areaCharts?.[activeChartKey];

  return (
    <Card className="border-border/60 shadow-xs overflow-hidden">
      {/* Header with Title and Mode Switcher */}
      <CardHeader className="border-b bg-muted/15 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Activity className="size-4" />
              </div>
              <CardTitle className="text-lg font-bold tracking-tight">
                {t("dashboard.charts.area.section_title")}
              </CardTitle>
            </div>
            <CardDescription className="text-xs sm:text-sm">
              {t("dashboard.charts.area.section_description")}
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Granularity Switcher */}
            <div className="flex items-center rounded-lg border bg-background p-0.5 text-xs shadow-2xs">
              {(["day", "week", "month", "year"] as const).map(
                (granularity) => (
                  <button
                    key={granularity}
                    type="button"
                    onClick={() => setGroupBy(granularity)}
                    className={cn(
                      "px-2.5 py-1 rounded-md font-medium capitalize transition-all",
                      groupBy === granularity ||
                        (!groupBy &&
                          granularity === currentChart?.filters?.group_by)
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {t(`dashboard.charts.area.granularity.${granularity}`)}
                  </button>
                ),
              )}
            </div>

            {/* View Mode Switcher */}
            <div className="flex items-center rounded-lg border bg-background p-0.5 text-xs shadow-2xs">
              <button
                type="button"
                onClick={() => setViewMode("focused")}
                className={cn(
                  "p-1.5 rounded-md transition-all",
                  viewMode === "focused"
                    ? "bg-muted text-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground",
                )}
                title={t("dashboard.charts.area.view_focused")}
              >
                <Layers className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-1.5 rounded-md transition-all",
                  viewMode === "grid"
                    ? "bg-muted text-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground",
                )}
                title={t("dashboard.charts.area.view_grid")}
              >
                <LayoutGrid className="size-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Chart Navigation Tabs */}
        {viewMode === "focused" && (
          <div className="flex items-center gap-1.5 overflow-x-auto pt-3 pb-1 scrollbar-thin">
            {CHART_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeChartKey === tab.key;
              const label = t(`dashboard.charts.area.tabs.${tab.i18nKey}`);
              return (
                <Button
                  key={tab.key}
                  variant={isActive ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveChartKey(tab.key)}
                  className={cn(
                    "h-8 gap-1.5 px-3 rounded-lg text-xs shrink-0 transition-all",
                    isActive
                      ? "shadow-2xs font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50 border-border/60",
                  )}
                >
                  <Icon className="size-3.5" />
                  <span>{label}</span>
                </Button>
              );
            })}
          </div>
        )}
      </CardHeader>

      <CardContent className="pt-6">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-[280px] w-full rounded-xl" />
          </div>
        ) : viewMode === "focused" ? (
          currentChart ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
                <div>
                  <h3 className="font-semibold text-base text-foreground tracking-tight">
                    {currentChart.title}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {currentChart.description}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="w-fit text-[10px] uppercase font-mono tracking-wider"
                >
                  {t("dashboard.charts.area.type", {
                    type: currentChart.subtype,
                  })}
                </Badge>
              </div>

              <ShadcnAreaChart chart={currentChart} showCard={false} />
            </div>
          ) : (
            <div className="text-center py-12 text-sm text-muted-foreground">
              {t("dashboard.charts.area.no_data")}
            </div>
          )
        ) : (
          /* Grid View of all Area Charts */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CHART_TABS.map((tab) => {
              const chartItem = areaCharts?.[tab.key];
              if (!chartItem) return null;
              return (
                <ShadcnAreaChart
                  key={tab.key}
                  chart={chartItem}
                  showCard={true}
                />
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default AreaChartsSection;
