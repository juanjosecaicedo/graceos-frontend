"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarIcon, Clock, Users, CheckCircle2 } from "lucide-react";
import { Statistics as StatisticsType } from "@/modules/events/types";
import { useTranslation } from "@/context/i18n-context";
import { EventStatCard } from "./statistics/EventStatCard";

export default function Statistics({
  statistics,
  isLoading,
}: {
  statistics?: StatisticsType | undefined;
  isLoading?: boolean;
}) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-border/80 shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="size-9 rounded-xl" />
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Skeleton className="h-8 w-20 rounded-md" />
              <Skeleton className="h-1.5 w-full rounded-full" />
              <Skeleton className="h-3 w-32 rounded-md" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const avgAttendance = statistics?.averageAttendancePerEvent || 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <EventStatCard
        title={t("events.stats.month")}
        value={statistics?.eventsOfMonth || 0}
        badgeText={t("events.stats.current_month") || "Mes actual"}
        description={t("events.stats.month_desc")}
        icon={<CalendarIcon className="size-4" />}
        hoverBorderClass="hover:border-primary/30"
        iconBoxClass="bg-primary/10 text-primary border-primary/20"
        badgeClass="bg-primary/5 text-primary border-primary/20"
      />
      <EventStatCard
        title={t("events.stats.attendance")}
        value={statistics?.totalAttendance || 0}
        badgeText={`Avg: ${avgAttendance}`}
        description={t("events.stats.attendance_desc", { avg: avgAttendance })}
        icon={<Users className="size-4" />}
        hoverBorderClass="hover:border-emerald-500/30"
        iconBoxClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
        badgeClass="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
      />
      <EventStatCard
        title={t("events.stats.completed")}
        value={statistics?.completedEvents || 0}
        badgeText={t("events.stats.finalized") || "Finalizados"}
        description={t("events.stats.completed_desc")}
        icon={<CheckCircle2 className="size-4" />}
        hoverBorderClass="hover:border-purple-500/30"
        iconBoxClass="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
        badgeClass="bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25"
      />
      <EventStatCard
        title={t("events.stats.upcoming")}
        value={statistics?.upcomingEventsThisWeek || 0}
        badgeText={t("events.stats.this_week") || "Esta semana"}
        description={t("events.stats.upcoming_desc")}
        icon={<Clock className="size-4" />}
        hoverBorderClass="hover:border-blue-500/30"
        iconBoxClass="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
        badgeClass="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25"
      />
    </div>
  );
}
