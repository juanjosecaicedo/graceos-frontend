"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Users,
  Calendar,
  DollarSign,
  TrendingUp,
  UserPlus,
  CalendarPlus,
  FileText,
  Heart,
  CalendarsIcon,
  ChurchIcon,
  TrendingDown,
  SquareArrowOutUpRightIcon,
  LandPlotIcon
} from "lucide-react"
import { useAuth } from "@/context/auth-context"
import { LogoutButton } from "@/components/auth/logout-button"
import Link from "next/link"
import { useTranslation } from "@/context/i18n-context"

import { IncomeExpensesChart } from "@/components/charts/income-expenses-chart"
import { AttendanceChart } from "@/components/charts/attendance-chart"
import { DonationsPieChart } from "@/components/charts/donations-pie-chart"
import { MembersGrowthChart } from "@/components/charts/members-growth-chart"
import { EventsChart } from "@/components/charts/events-chart"
import { cn, formatPrice } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { useStatistics } from "@/hooks/queries/useStatistics";
import RecentActivities from "./components/recentActivities";
import TodaysBirthdays from "@/modules/members/components/todaysBirthdays";
import PendingAppointmentsAlert from "@/modules/appointments/components/pending-appointments-alert";
import LowSpiritualLevelAlert from "@/modules/spiritual-tracking/components/low-spiritual-level-alert";
import VisitorsAlert from "@/modules/members/components/visitors-alert";
import { DatePickerWithRange } from "@/components/ui/date-range-picker";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";
import { FeedbackButton } from "@/modules/feedback/components/FeedbackButton";
import { useSettings } from "@/context/settings-context"
import ChruchComboboxField from "@/components/Church"

export default function DashboardPage() {
  const { user, hasPermission } = useAuth()
  const { t } = useTranslation()
  const { get } = useSettings()


  // States for filters
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString())
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [church, setChurch] = useState<number | string | undefined>(undefined)


  const { data, isLoading: loading } = useStatistics({
    churchIds: church ? String(church) : "all",
    year: selectedYear,
    startDate: dateRange?.from ? format(dateRange.from, "yyyy-MM-dd") : undefined,
    endDate: dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : undefined,
  })


  if (!user) return <div></div>

  const quickActions = [
    {
      title: t("dashboard.quick_actions.add_member.title"),
      description: t("dashboard.quick_actions.add_member.description"),
      icon: UserPlus,
      href: "/members",
      permission: "view_members",
      color: "text-blue-600",
    },
    {
      title: t("dashboard.quick_actions.create_event.title"),
      description: t("dashboard.quick_actions.create_event.description"),
      icon: CalendarPlus,
      href: "/events",
      permission: "create_events",
      color: "text-green-600",
    },
    {
      title: t("dashboard.quick_actions.new_news.title"),
      description: t("dashboard.quick_actions.new_news.description"),
      icon: FileText,
      href: "/news",
      permission: "view_news",
      color: "text-purple-600",
    },
    {
      title: t("dashboard.quick_actions.manage_incomes.title"),
      description: t("dashboard.quick_actions.manage_incomes.description"),
      icon: TrendingUp,
      href: "/finances/incomes",
      permission: "view_incomes",
      color: "text-blue-600",
    },
    {
      title: t("dashboard.quick_actions.manage_services.title"),
      description: t("dashboard.quick_actions.manage_services.description"),
      icon: CalendarsIcon,
      href: "/services",
      permission: "view_services",
      color: "text-blue-600",
    },
    {
      title: t("dashboard.quick_actions.manage_expenses.title"),
      description: t("dashboard.quick_actions.manage_expenses.description"),
      icon: TrendingDown,
      href: "/finances/expenses",
      permission: "view_expenses",
      color: "text-red-600",
    },
    {
      title: t("dashboard.quick_actions.churches.title"),
      description: t("dashboard.quick_actions.churches.description"),
      icon: ChurchIcon,
      href: "/churches",
      permission: "view_churches",
      color: "text-green-600",
    }
  ]

  const { data: statistics } = data || {}

  const stats = [
    {
      title: t("dashboard.stats.total_members"),
      value: statistics?.members.total_members || 0,
      change: statistics?.members.growth_percentage,
      changeType: ((statistics?.members.total_members_current_month ?? 0) > (statistics?.members.total_members_previous_month ?? 0))
        ? "positive"
        : "negative",
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: t("dashboard.stats.events_this_month"),
      value: statistics?.events.events_of_month || 0,
      change: statistics?.events.growth_percentage,
      changeType: ((statistics?.events.total_events_current_month ?? 0) > (statistics?.events.total_events_previous_month ?? 0))
        ? "positive"
        : "negative",
      icon: Calendar,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: t("dashboard.stats.monthly_income"),
      value: formatPrice(statistics?.incomes.total_incomes_current_month || 0),
      change: statistics?.incomes.growth_percentage,
      changeType: ((statistics?.incomes.total_incomes_current_month ?? 0) > (statistics?.incomes.total_incomes_previous_month ?? 0))
        ? "positive"
        : "negative",
      icon: DollarSign,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
      isVisible: get('enable_income_widget') === "true"
    },
    {
      title: t("dashboard.stats.average_attendance"),
      value: statistics?.event_attendance.overall_average_attendance || 0,
      change: statistics?.event_attendance.growth_percentage || 0,
      changeType: ((statistics?.event_attendance.current_month_average_attendance ?? 0) > (statistics?.event_attendance.previous_month_average_attendance ?? 0))
        ? "positive"
        : "negative",
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ]


  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t("dashboard.title")}</h2>
          <p className="text-muted-foreground">
            {t("dashboard.welcome", { name: user.name })}
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <LogoutButton variant="button" />
        </div>
      </div>

      <TodaysBirthdays />

      {/* Filters Section */}
      <div className="flex flex-wrap items-center gap-4 bg-muted/40 p-4 rounded-xl border shadow-xs">

        <div className="flex flex-col gap-1.5 min-w-[200px]">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">{t("dashboard.filters.church")}</span>

          <div className="flex gap-1 flex-wrap">
            <ChruchComboboxField
              type="openField"
              placeholder={t("dashboard.filters.church")}
              value={church as number}
              onChange={setChurch}
              className="w-[220px] md:w-[290px]"
              enabledClearButton={true}
              filterByType={true}
            />
            {/* TODO: Add filter by type of church */}
          </div>
        </div>


        <div className="flex flex-col gap-1.5 md:min-w-[260px]">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">{t("dashboard.filters.date_range")}</span>
          <DatePickerWithRange date={dateRange} setDate={setDateRange} />
        </div>

        <div className="flex flex-col gap-1.5 min-w-[120px]">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider ml-1">{t("dashboard.filters.year")}</span>
          <Select
            value={selectedYear}
            onValueChange={(val) => {
              setSelectedYear(val)
              setDateRange(undefined) // Clear date range when year changes
            }}
          >
            <SelectTrigger className="bg-background border-muted-foreground/20">
              <SelectValue placeholder={t("dashboard.filters.select_year")} />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(y => (
                <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="ml-auto flex items-center gap-3">
          {(church !== undefined || dateRange || selectedYear !== new Date().getFullYear().toString()) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedYear(new Date().getFullYear().toString())
                setDateRange(undefined)
                setChurch(undefined)
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              {t("dashboard.filters.clear")}
            </Button>
          )}
          {loading && <div className="flex items-center gap-2 text-sm text-muted-foreground animate-pulse">
            <Spinner className="h-4 w-4" /> {t("dashboard.filters.updating")}
          </div>}
        </div>
      </div>



      {/* Stats Grid */}
      <div
        className={cn("grid gap-4 md:grid-cols-2 lg:grid-cols-3", {
          "lg:grid-cols-4": get('enable_income_widget') === 'true'
        })
        }
      >
        {stats.filter((stat) => stat.isVisible !== false).map((stat) => (
          <Card key={stat.title} className="relative overflow-hidden group hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2 rounded-full ${stat.bgColor} group-hover:scale-110 transition-transform`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground flex items-center mt-1">
                <TrendingUp className={`h-3 w-3 mr-1 ${stat.changeType === "positive" ? "text-green-600" : "text-red-600"}`} />
                <span className={stat.changeType === "positive" ? "text-green-600" : "text-red-600"}>
                  {stat.change}%
                </span>
                <span className="ml-1">{t("dashboard.stats.since_last_month")}</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <PendingAppointmentsAlert church={church} />

      <LowSpiritualLevelAlert church={church} />

      <VisitorsAlert church={church} />

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        {/* Ingresos vs Gastos */}
        {get('enable_income_widget') === 'true' && (
          <Card className="col-span-2 shadow-xs border-muted-foreground/10">
            <CardContent className="pt-6 h-full">
              {!statistics && loading && <div className="flex items-center justify-center h-48"><Spinner /></div>}
              {statistics && (
                <IncomeExpensesChart incomeVsExpenses={statistics.financial.income_vs_expenses} />
              )}
            </CardContent>
          </Card>
        )}

        {/* Asistencia Semanal */}
        <Card className="col-span-1 shadow-xs border-muted-foreground/10">
          <CardContent className="pt-6 h-full">
            {!statistics && loading && <div className="flex items-center justify-center h-48"><Spinner /></div>}
            {statistics && (
              <AttendanceChart weeklyAttendanceStats={statistics.event_attendance.weekly_attendance_stats} />
            )}
          </CardContent>
        </Card>


        {/* Tipos de Donaciones */}
        {get('enable_donation_widget') === 'true' && (
          <Card className="shadow-xs border-muted-foreground/10 flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-600" />
                {t("dashboard.charts.donation_types")}
              </CardTitle>
              <CardDescription>{t("dashboard.charts.income_distribution")}</CardDescription>
            </CardHeader>
            <CardContent>
              {!statistics && loading && <div className="flex items-center justify-center h-48"><Spinner /></div>}
              {statistics && (
                <DonationsPieChart donationTypes={statistics?.financial.donation_types} />
              )}
            </CardContent>
          </Card>
        )}

        {/* Crecimiento de Miembros */}
        <Card className="shadow-xs border-muted-foreground/10 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              {t("dashboard.charts.member_growth")}
            </CardTitle>
            <CardDescription>{t("dashboard.charts.last_6_months")}</CardDescription>
          </CardHeader>
          <CardContent>
            {!statistics && loading && <div className="flex items-center justify-center h-48"><Spinner /></div>}
            {(statistics && statistics?.members.member_growth_chart_data) && (
              <MembersGrowthChart memberGrowthChartData={statistics?.members.member_growth_chart_data} />
            )}
          </CardContent>
        </Card>

        {/* Eventos por Mes */}
        <Card className="shadow-xs border-muted-foreground/10 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarsIcon className="h-5 w-5 text-green-600" />
              {t("dashboard.charts.monthly_events")}
            </CardTitle>
            <CardDescription>{t("dashboard.charts.scheduled_activities")}</CardDescription>
          </CardHeader>
          <CardContent>
            {!statistics && loading && <div className="flex items-center justify-center h-48"><Spinner /></div>}
            {statistics?.events.events_by_month_chart && (
              <EventsChart eventsByMonthChart={statistics.events.events_by_month_chart} />
            )}
          </CardContent>
        </Card>
      </div>


      <FeedbackButton />

      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
        {/* Quick Actions */}
        <Card className="shadow-xs border-muted-foreground/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LandPlotIcon className="h-5 w-5" />
              {t("dashboard.quick_actions.title")}
            </CardTitle>
            <CardDescription>{t("dashboard.quick_actions.description")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {quickActions.map((action) => {
                const canPerform = hasPermission(action.permission)
                return (
                  <div
                    key={action.title}
                    className={`flex items-center space-x-4 rounded-lg border p-3 transition-colors ${canPerform ? "hover:bg-accent cursor-pointer" : "opacity-50"
                      }`}
                  >
                    <div className="p-2 rounded-full bg-muted">
                      <action.icon className={`h-5 w-5 ${action.color}`} />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">{action.title}</p>
                      <p className="text-xs text-muted-foreground">{action.description}</p>
                    </div>
                    {canPerform && (
                      <Button asChild size="sm" variant="outline">
                        <Link href={action.href}>
                          <SquareArrowOutUpRightIcon className="h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <RecentActivities />
      </div>
    </div>
  )
}
