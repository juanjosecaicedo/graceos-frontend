"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CalendarIcon, Clock, Users, CheckCircle2 } from "lucide-react";
import { Statistics as StatisticsType } from "@/modules/events/types";
import { useTranslation } from "@/context/i18n-context";
import { Skeleton } from "@/components/ui/skeleton";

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

  const eventsOfMonth = statistics?.eventsOfMonth || 0;
  const totalAttendance = statistics?.totalAttendance || 0;
  const completedEvents = statistics?.completedEvents || 0;
  const upcomingEvents = statistics?.upcomingEventsThisWeek || 0;
  const avgAttendance = statistics?.averageAttendancePerEvent || 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: Eventos del Mes */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-primary/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("events.stats.month")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
            <CalendarIcon className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {eventsOfMonth}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-primary/5 text-primary border-primary/20"
            >
              {t("events.stats.current_month") || "Mes actual"}
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {t("events.stats.month_desc")}
          </p>
        </CardContent>
      </Card>

      {/* Card 2: Asistencia Total */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-emerald-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("events.stats.attendance")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Users className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {totalAttendance}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
            >
              Avg: {avgAttendance}
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {t("events.stats.attendance_desc", { avg: avgAttendance })}
          </p>
        </CardContent>
      </Card>

      {/* Card 3: Completados */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-purple-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("events.stats.completed")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0">
            <CheckCircle2 className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {completedEvents}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25"
            >
              {t("events.stats.finalized") || "Finalizados"}
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {t("events.stats.completed_desc")}
          </p>
        </CardContent>
      </Card>

      {/* Card 4: Próximos Eventos */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-blue-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("events.stats.upcoming")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0">
            <Clock className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">
              {upcomingEvents}
            </span>
            <Badge
              variant="outline"
              className="text-[11px] font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25"
            >
              {t("events.stats.this_week") || "Esta semana"}
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" />
          <p className="text-xs text-muted-foreground">
            {t("events.stats.upcoming_desc")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
