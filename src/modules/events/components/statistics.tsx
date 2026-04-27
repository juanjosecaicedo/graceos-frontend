import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarIcon, Clock, Users } from "lucide-react";
import { Statistics as StatisticsType } from "@/modules/events/types";
import { useTranslation } from "@/context/i18n-context";

export default function Statistics({ statistics }: {
  statistics: StatisticsType | undefined
}) {
  const { t } = useTranslation()

  return (
    <div className="grid gap-4 md:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("events.stats.month")}</CardTitle>
          <CalendarIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{statistics?.eventsOfMonth}</div>
          <p className="text-xs text-muted-foreground">{t("events.stats.month_desc")}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("events.stats.attendance")}</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{statistics?.totalAttendance}</div>
          <p className="text-xs text-muted-foreground">{t("events.stats.attendance_desc", { avg: statistics?.averageAttendancePerEvent || 0 })}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("events.stats.completed")}</CardTitle>
          <CalendarIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{statistics?.completedEvents}</div>
          <p className="text-xs text-muted-foreground">{t("events.stats.completed_desc")}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("events.stats.upcoming")}</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{statistics?.upcomingEventsThisWeek}</div>
          <p className="text-xs text-muted-foreground">{t("events.stats.upcoming_desc")}</p>
        </CardContent>
      </Card>
    </div>
  )
}