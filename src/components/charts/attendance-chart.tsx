"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { WeeklyAttendanceStat } from "@/types/statistics";

import { useTranslation } from "@/context/i18n-context"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import { UserRoundX } from "lucide-react";

interface Props {
  weeklyAttendanceStats: WeeklyAttendanceStat[]
}

export function AttendanceChart({ weeklyAttendanceStats }: Props) {
  const { t } = useTranslation()
  const chartConfig = {
    attendees: {
      label: t("dashboard.charts.attendees"),
      color: "#10b981",
    },
  } satisfies ChartConfig

  return (
    <Card className="border-none shadow-none p-0 h-full flex flex-col justify-between">
      <CardHeader className="px-0">
        <CardTitle>{t("dashboard.charts.attendance_title")}</CardTitle>
        <CardDescription>{t("dashboard.charts.attendance_description")}</CardDescription>
      </CardHeader>
      <CardContent className="p-0 flex flex-col items-center">
        {!weeklyAttendanceStats || weeklyAttendanceStats?.length === 0 && (
          <Empty className="border border-dashed w-full">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UserRoundX />
              </EmptyMedia>
              <EmptyTitle>{t("dashboard.charts.attendance_empty.title")}</EmptyTitle>
              <EmptyDescription>{t("dashboard.charts.attendance_empty.description")}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
        {weeklyAttendanceStats && weeklyAttendanceStats.length > 0 && (
          <ChartContainer config={chartConfig}>
            <BarChart accessibilityLayer data={weeklyAttendanceStats}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="service"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar dataKey="attendees" fill="var(--color-attendees)" radius={8} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}

export default AttendanceChart
