import { format, subMonths } from "date-fns"
import { CalendarDays, DollarSign, UserCheck, UserPlus, Users } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import { useSettings } from "@/context/settings-context"
import { useTranslation } from "@/context/i18n-context"
import { formatCurrency } from "@/lib/helpers"
import { PERMISSIONS } from "@/lib/permissions"
import type { Root } from "@/types/statistics"
import type { Kpi } from "../components/kpi/kpi-card"
import { buildDelta, signed, toneOf } from "../utils/delta"
import { useDateLocale } from "./useClientNow"

export function useKpis(stats: Root["data"] | undefined, custom: boolean): Kpi[] {
  const { t, locale } = useTranslation()
  const { hasPermission } = useAuth()
  const { get } = useSettings()
  const dateLocale = useDateLocale()
  if (!stats) return []

  const { members, events, event_attendance: attendance, incomes } = stats
  const month = format(subMonths(new Date(), 1), "MMMM", { locale: dateLocale })
  const versus = custom ? t("dashboard.kpi.vs_prev_period") : t("dashboard.kpi.vs_prev_month", { month })
  const number = (value = 0) => value.toLocaleString(locale, { maximumFractionDigits: 1 })
  const path = (url: string) => `/${locale}${url}`
  const joined = members.new_this_month ?? 0

  const cards: (Kpi | false)[] = [
    {
      key: "members", icon: Users, href: path("/members"), label: t("dashboard.kpi.active_members"),
      value: number(members.active_members ?? members.total_members),
      delta: { text: signed(joined, locale), tone: toneOf(joined) },
      note: t(custom ? "dashboard.kpi.in_period" : "dashboard.kpi.this_month"),
      series: members.member_growth_chart_data?.chart_data.map((p) => p.members) ?? [],
    },
    {
      key: "attendance", icon: UserCheck, href: path("/events"), label: t("dashboard.kpi.avg_attendance"),
      value: number(attendance.current_month_average_attendance),
      delta: buildDelta(attendance.current_month_average_attendance, attendance.previous_month_average_attendance, locale),
      note: versus,
      series: attendance.monthly_average_series?.map((p) => p.average) ?? [],
    },
    {
      key: "events", icon: CalendarDays, href: path("/events"), label: t("dashboard.kpi.events_month"),
      value: number(events.events_of_month),
      delta: { text: number(events.total_events_previous_month), tone: "neutral" },
      note: custom ? t("dashboard.kpi.previous_period") : t("dashboard.kpi.in_month", { month }),
      series: events.events_by_month_chart?.chart_data.slice(0, new Date().getMonth() + 1).map((p) => p.events) ?? [],
    },
    {
      key: "visitors", icon: UserPlus, href: path("/members/visitors"), label: t("dashboard.kpi.new_visitors"),
      value: number(members.new_visitors_current),
      delta: buildDelta(members.new_visitors_current ?? 0, members.new_visitors_previous ?? 0, locale),
      note: versus,
      series: members.visitors_series?.map((p) => p.visitors) ?? [],
    },
    get<string>("enable_income_widget") === "true" && hasPermission(PERMISSIONS.INCOMES.VIEW) && {
      key: "income", icon: DollarSign, href: path("/finances/incomes"), label: t("dashboard.kpi.income_month"),
      value: formatCurrency(incomes.total_incomes_current_month),
      delta: buildDelta(incomes.total_incomes_current_month, incomes.total_incomes_previous_month, locale),
      note: versus,
      series: [incomes.total_incomes_previous_month, incomes.total_incomes_current_month],
    },
  ]

  return cards.filter((card): card is Kpi => Boolean(card))
}
