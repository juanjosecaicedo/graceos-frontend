"use client"

import { CalendarIcon, CheckCircle2, Clock, Users } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import type { Statistics as StatisticsType } from "@/modules/events/types"

export default function Statistics({
  statistics,
  isLoading,
}: {
  statistics?: StatisticsType
  isLoading?: boolean
}) {
  const { t } = useTranslation()
  const avgAttendance = statistics?.averageAttendancePerEvent || 0

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={4}>
      <StatCard
        icon={CalendarIcon}
        label={t("events.stats.month")}
        value={statistics?.eventsOfMonth || 0}
        note={t("events.stats.month_desc")}
      />
      <StatCard
        icon={Users}
        label={t("events.stats.attendance")}
        value={statistics?.totalAttendance || 0}
        note={t("events.stats.attendance_desc", { avg: avgAttendance })}
      />
      <StatCard
        icon={CheckCircle2}
        label={t("events.stats.completed")}
        value={statistics?.completedEvents || 0}
        tone="positive"
        note={t("events.stats.completed_desc")}
      />
      <StatCard
        icon={Clock}
        label={t("events.stats.upcoming")}
        value={statistics?.upcomingEventsThisWeek || 0}
        note={t("events.stats.upcoming_desc")}
      />
    </StatCardsGrid>
  )
}
