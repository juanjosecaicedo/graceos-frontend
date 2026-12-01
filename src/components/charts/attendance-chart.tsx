"use client"

import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { WeeklyAttendanceStat } from "@/types/statistics"
import { useTranslation } from "@/context/i18n-context"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { UserRoundX, Users } from "lucide-react"

interface Props {
  weeklyAttendanceStats?: WeeklyAttendanceStat[]
}

export function AttendanceChart({ weeklyAttendanceStats }: Props) {
  const { t } = useTranslation()

  const chartConfig = {
    attendees: {
      label: t("dashboard.charts.attendees"),
      color: "#10b981",
    },
  } satisfies ChartConfig

  const hasData = Array.isArray(weeklyAttendanceStats) && weeklyAttendanceStats.length > 0

  if (!hasData) {
    return (
      <Empty className="border border-dashed w-full min-h-[250px] my-auto">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UserRoundX />
          </EmptyMedia>
          <EmptyTitle>{t("dashboard.charts.attendance_empty.title")}</EmptyTitle>
          <EmptyDescription>{t("dashboard.charts.attendance_empty.description")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  const totalAttendees = weeklyAttendanceStats.reduce(
    (sum, stat) => sum + (stat.attendees || 0),
    0
  )
  const mostAttended = weeklyAttendanceStats[0]

  return (
    <div className="w-full h-full flex flex-col justify-between">
      <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
        <BarChart
          accessibilityLayer
          data={weeklyAttendanceStats}
          margin={{ top: 20, right: 12, left: 12, bottom: 8 }}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="service"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tickFormatter={(value) =>
              typeof value === "string"
                ? value.length > 14
                  ? `${value.slice(0, 12)}...`
                  : value
                : String(value ?? "")
            }
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={32}
          />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Bar dataKey="attendees" fill="var(--color-attendees)" radius={8}>
            <LabelList
              position="top"
              offset={8}
              className="fill-foreground font-semibold text-xs"
              fontSize={12}
            />
          </Bar>
        </BarChart>
      </ChartContainer>

      <div className="mt-4 pt-4 border-t border-dashed flex flex-col gap-2">
        <div className="flex gap-2 leading-none font-semibold text-foreground items-center text-sm">
          <span>
            {t("dashboard.charts.most_attended_service")}: {mostAttended?.service}
          </span>
          <Users className="h-4 w-4 text-emerald-600" />
        </div>
        <div className="text-muted-foreground text-xs">
          {t("dashboard.charts.total_attendees")}: {totalAttendees}
        </div>
      </div>
    </div>
  )
}

export default AttendanceChart
