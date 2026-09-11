"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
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
  TrendingDown,
  UserPlus,
  CalendarPlus,
  FileText,
  Heart,
  CalendarsIcon,
  ChurchIcon,
  LandPlotIcon,
  ArrowRight,
  Filter,
  X,
  Sparkles,
} from "lucide-react"
import { useAuth } from "@/context/auth-context"
import { LogoutButton } from "@/components/auth/logout-button"
import Link from "next/link"
import { useTranslation } from "@/context/i18n-context"
import UserAvatar from "@/components/user-avatar"

import { IncomeExpensesChart } from "@/components/charts/income-expenses-chart"
import { AttendanceChart } from "@/components/charts/attendance-chart"
import { DonationsPieChart } from "@/components/charts/donations-pie-chart"
import { MembersGrowthChart } from "@/components/charts/members-growth-chart"
import { EventsChart } from "@/components/charts/events-chart"
import { cn, formatPrice } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"
import { useStatistics } from "@/hooks/queries/useStatistics"
import RecentActivities from "@/modules/audit-logs/components/recent-activities"
import TodaysBirthdays from "@/modules/members/components/todaysBirthdays"
import PendingAppointmentsAlert from "@/modules/appointments/components/pending-appointments-alert"
import LowSpiritualLevelAlert from "@/modules/spiritual-tracking/components/low-spiritual-level-alert"
import VisitorsAlert from "@/modules/members/components/visitors-alert"
import { DatePickerWithRange } from "@/components/ui/date-range-picker"
import { DateRange } from "react-day-picker"
import { format } from "date-fns"
import { FeedbackButton } from "@/modules/feedback/components/FeedbackButton"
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

  if (!user) return null

  const quickActions = [
    {
      title: t("dashboard.quick_actions.add_member.title"),
      description: t("dashboard.quick_actions.add_member.description"),
      icon: UserPlus,
      href: "/members",
      permission: "view_members",
      badgeColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    },
    {
      title: t("dashboard.quick_actions.create_event.title"),
      description: t("dashboard.quick_actions.create_event.description"),
      icon: CalendarPlus,
      href: "/events",
      permission: "create_events",
      badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    },
    {
      title: t("dashboard.quick_actions.new_news.title"),
      description: t("dashboard.quick_actions.new_news.description"),
      icon: FileText,
      href: "/news",
      permission: "view_news",
      badgeColor: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    },
    {
      title: t("dashboard.quick_actions.manage_incomes.title"),
      description: t("dashboard.quick_actions.manage_incomes.description"),
      icon: TrendingUp,
      href: "/finances/incomes",
      permission: "view_incomes",
      badgeColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    },
    {
      title: t("dashboard.quick_actions.manage_services.title"),
      description: t("dashboard.quick_actions.manage_services.description"),
      icon: CalendarsIcon,
      href: "/services",
      permission: "view_services",
      badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    },
    {
      title: t("dashboard.quick_actions.manage_expenses.title"),
      description: t("dashboard.quick_actions.manage_expenses.description"),
      icon: TrendingDown,
      href: "/finances/expenses",
      permission: "view_expenses",
      badgeColor: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    },
    {
      title: t("dashboard.quick_actions.churches.title"),
      description: t("dashboard.quick_actions.churches.description"),
      icon: ChurchIcon,
      href: "/churches",
      permission: "view_churches",
      badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    },
  ]

  const { data: statistics } = data || {}

  const stats = [
    {
      title: t("dashboard.stats.total_members"),
      value: statistics?.members.total_members || 0,
      change: statistics?.members.growth_percentage,
      changeType:
        (statistics?.members.total_members_current_month ?? 0) >=
          (statistics?.members.total_members_previous_month ?? 0)
          ? "positive"
          : "negative",
      icon: Users,
      iconColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    },
    {
      title: t("dashboard.stats.events_this_month"),
      value: statistics?.events.events_of_month || 0,
      change: statistics?.events.growth_percentage,
      changeType:
        (statistics?.events.total_events_current_month ?? 0) >=
          (statistics?.events.total_events_previous_month ?? 0)
          ? "positive"
          : "negative",
      icon: Calendar,
      iconColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    },
    {
      title: t("dashboard.stats.monthly_income"),
      value: formatPrice(statistics?.incomes.total_incomes_current_month || 0),
      change: statistics?.incomes.growth_percentage,
      changeType:
        (statistics?.incomes.total_incomes_current_month ?? 0) >=
          (statistics?.incomes.total_incomes_previous_month ?? 0)
          ? "positive"
          : "negative",
      icon: DollarSign,
      iconColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      isVisible: get("enable_income_widget") === "true",
    },
    {
      title: t("dashboard.stats.average_attendance"),
      value: statistics?.event_attendance.overall_average_attendance || 0,
      change: statistics?.event_attendance.growth_percentage || 0,
      changeType:
        (statistics?.event_attendance.current_month_average_attendance ?? 0) >=
          (statistics?.event_attendance.previous_month_average_attendance ?? 0)
          ? "positive"
          : "negative",
      icon: TrendingUp,
      iconColor: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    },
  ]

  const isFiltered =
    church !== undefined ||
    dateRange !== undefined ||
    selectedYear !== new Date().getFullYear().toString()

  return (
    <div className="flex flex-col gap-6 p-4 md:p-8 pt-6">
      {/* Welcome Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-card/60 p-4 sm:p-6 rounded-2xl border shadow-xs">
        <div className="flex items-center gap-4">
          <UserAvatar
            name={user.name || "Usuario"}
            className="size-12 rounded-xl border-2 border-background shadow-xs shrink-0"
          />
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                {t("dashboard.welcome", { name: user.name })}
              </h1>
              <Sparkles className="size-5 text-amber-500 animate-pulse" />
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {t("dashboard.title")} — Visión general y métricas operativas
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <LogoutButton variant="button" />
        </div>
      </div>

      <TodaysBirthdays />

      {/* Filter Bar */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="border-b bg-muted/20 py-3 px-4 sm:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Filter className="size-3.5 text-primary" />
              <span>{t("dashboard.filters.church")} & Filtros</span>
            </div>

            {loading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground animate-pulse">
                <Spinner className="size-3.5" />
                <span>{t("dashboard.filters.updating")}</span>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-[1fr_1fr_160px_auto] items-end">
            <div className="flex flex-col gap-1.5 min-w-0">
              <label className="text-xs font-medium text-muted-foreground">
                {t("dashboard.filters.church")}
              </label>
              <ChruchComboboxField
                type="openField"
                placeholder={t("dashboard.filters.church")}
                value={church as number}
                onChange={setChurch}
                className="w-full h-9 bg-background"
                enabledClearButton={true}
                filterByType={true}
              />
            </div>

            <div className="flex flex-col gap-1.5 min-w-0">
              <label className="text-xs font-medium text-muted-foreground">
                {t("dashboard.filters.date_range")}
              </label>
              <DatePickerWithRange date={dateRange} setDate={setDateRange} className="w-full" />
            </div>

            <div className="flex flex-col gap-1.5 min-w-0">
              <label className="text-xs font-medium text-muted-foreground">
                {t("dashboard.filters.year")}
              </label>
              <Select
                value={selectedYear}
                onValueChange={(val) => {
                  setSelectedYear(val)
                  setDateRange(undefined)
                }}
              >
                <SelectTrigger className="h-9 bg-background w-full">
                  <SelectValue placeholder={t("dashboard.filters.select_year")} />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map((y) => (
                    <SelectItem key={y} value={y.toString()}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {isFiltered ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedYear(new Date().getFullYear().toString())
                  setDateRange(undefined)
                  setChurch(undefined)
                }}
                className="h-9 px-3 text-xs text-muted-foreground hover:text-foreground border-dashed"
              >
                <X className="mr-1.5 size-3.5 text-muted-foreground" />
                {t("dashboard.filters.clear")}
              </Button>
            ) : (
              <div className="hidden lg:block h-9" />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div
        className={cn("grid gap-4 grid-cols-1 sm:grid-cols-2", {
          "lg:grid-cols-4": get("enable_income_widget") === "true",
          "lg:grid-cols-3": get("enable_income_widget") !== "true",
        })}
      >
        {stats
          .filter((stat) => stat.isVisible !== false)
          .map((stat) => (
            <Card
              key={stat.title}
              className="relative overflow-hidden transition-all duration-200 hover:shadow-md hover:border-primary/30"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div
                  className={cn(
                    "flex size-9 items-center justify-center rounded-xl border",
                    stat.iconColor
                  )}
                >
                  <stat.icon className="size-4" />
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {loading ? (
                  <Skeleton className="h-8 w-24 rounded-md" />
                ) : (
                  <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
                )}

                <div className="flex items-center gap-2">
                  <Badge
                    variant="secondary"
                    className={cn(
                      "gap-1 text-[11px] font-normal px-2 py-0.5",
                      stat.changeType === "positive"
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
                        : "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20"
                    )}
                  >
                    {stat.changeType === "positive" ? (
                      <TrendingUp className="size-3" />
                    ) : (
                      <TrendingDown className="size-3" />
                    )}
                    <span>{stat.change}%</span>
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {t("dashboard.stats.since_last_month")}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      <PendingAppointmentsAlert church={church} />
      <LowSpiritualLevelAlert church={church} />
      <VisitorsAlert church={church} />

      {/* Charts Section */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        {/* Ingresos vs Gastos */}
        {get("enable_income_widget") === "true" && (
          <Card className="col-span-1 lg:col-span-2 border-border/60 shadow-xs">
            <CardContent className="pt-6 h-full">
              {!statistics && loading ? (
                <div className="flex items-center justify-center h-48">
                  <Spinner />
                </div>
              ) : (
                statistics && (
                  <IncomeExpensesChart
                    incomeVsExpenses={statistics.financial.income_vs_expenses}
                  />
                )
              )}
            </CardContent>
          </Card>
        )}

        {/* Asistencia Semanal */}
        <Card className="col-span-1 border-border/60 shadow-xs">
          <CardContent className="pt-6 h-full">
            {!statistics && loading ? (
              <div className="flex items-center justify-center h-48">
                <Spinner />
              </div>
            ) : (
              statistics && (
                <AttendanceChart
                  weeklyAttendanceStats={statistics.event_attendance.weekly_attendance_stats}
                />
              )
            )}
          </CardContent>
        </Card>

        {/* Tipos de Donaciones */}
        {get("enable_donation_widget") === "true" && (
          <Card className="border-border/60 shadow-xs flex flex-col justify-between">
            <CardHeader className="border-b bg-muted/20 pb-3">
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <div className="flex size-7 items-center justify-center rounded-lg bg-red-500/10 text-red-600 dark:text-red-400">
                  <Heart className="size-4" />
                </div>
                {t("dashboard.charts.donation_types")}
              </CardTitle>
              <CardDescription className="text-xs">
                {t("dashboard.charts.income_distribution")}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              {!statistics && loading ? (
                <div className="flex items-center justify-center h-48">
                  <Spinner />
                </div>
              ) : (
                statistics && (
                  <DonationsPieChart donationTypes={statistics?.financial.donation_types} />
                )
              )}
            </CardContent>
          </Card>
        )}

        {/* Crecimiento de Miembros */}
        <Card className="border-border/60 shadow-xs flex flex-col justify-between">
          <CardHeader className="border-b bg-muted/20 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <div className="flex size-7 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <TrendingUp className="size-4" />
              </div>
              {t("dashboard.charts.member_growth")}
            </CardTitle>
            <CardDescription className="text-xs">
              {t("dashboard.charts.last_6_months")}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {!statistics && loading ? (
              <div className="flex items-center justify-center h-48">
                <Spinner />
              </div>
            ) : (
              statistics?.members.member_growth_chart_data && (
                <MembersGrowthChart
                  memberGrowthChartData={statistics?.members.member_growth_chart_data}
                />
              )
            )}
          </CardContent>
        </Card>

        {/* Eventos por Mes */}
        <Card className="border-border/60 shadow-xs flex flex-col justify-between">
          <CardHeader className="border-b bg-muted/20 pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CalendarsIcon className="size-4" />
              </div>
              {t("dashboard.charts.monthly_events")}
            </CardTitle>
            <CardDescription className="text-xs">
              {t("dashboard.charts.scheduled_activities")}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {!statistics && loading ? (
              <div className="flex items-center justify-center h-48">
                <Spinner />
              </div>
            ) : (
              statistics?.events.events_by_month_chart && (
                <EventsChart eventsByMonthChart={statistics.events.events_by_month_chart} />
              )
            )}
          </CardContent>
        </Card>
      </div>

      <FeedbackButton />

      {/* Quick Actions & Recent Activity Grid */}
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
        {/* Quick Actions Grid */}
        <Card className="border-border/60 shadow-xs">
          <CardHeader className="border-b bg-muted/20 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <LandPlotIcon className="size-4" />
              </div>
              <div>
                <CardTitle className="text-base font-semibold tracking-tight">
                  {t("dashboard.quick_actions.title")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {t("dashboard.quick_actions.description")}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {quickActions.map((action) => {
                const canPerform = hasPermission(action.permission)
                const ActionIcon = action.icon

                if (!canPerform) return null

                return (
                  <Link
                    key={action.title}
                    href={action.href}
                    className="group relative flex items-start gap-3 rounded-xl border p-3.5 transition-all duration-200 hover:border-primary/40 hover:shadow-xs hover:bg-muted/40"
                  >
                    <div
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-xl border",
                        action.badgeColor
                      )}
                    >
                      <ActionIcon className="size-4" />
                    </div>

                    <div className="flex flex-1 flex-col gap-0.5 min-w-0 pr-4">
                      <p className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                        {action.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground line-clamp-2 leading-snug">
                        {action.description}
                      </p>
                    </div>

                    <ArrowRight className="absolute right-3 top-3.5 size-4 text-muted-foreground opacity-40 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:text-primary transition-all" />
                  </Link>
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

