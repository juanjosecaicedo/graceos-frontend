"use client"

import { format, parseISO } from "date-fns"
import DonationsPieChart from "@/components/charts/donations-pie-chart"
import { useSettings } from "@/context/settings-context"
import { useTranslation } from "@/context/i18n-context"
import type { Root } from "@/types/statistics"
import { useDateLocale } from "../../hooks/useClientNow"
import { monthLabel } from "../../utils/month-label"
import { ChartCard } from "./chart-card"
import { ColumnBars } from "./column-bars"
import { ServiceBars } from "./service-bars"

export function ChartsRow({ stats }: { stats: Root["data"] }) {
  const { t } = useTranslation()
  const { get } = useSettings()
  const locale = useDateLocale()
  const growth = stats.members.member_growth_chart_data?.chart_data.slice(-6) ?? []
  const events = stats.events.events_by_month_chart
  const month = new Date().getMonth()

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5">
      <ServiceBars attendance={stats.event_attendance} />
      <ChartCard title={t("dashboard.cards.new_members")} subtitle={t("dashboard.cards.last_6_months")}
        total={String(growth.reduce((sum, p) => sum + p.new_members, 0))}>
        <ColumnBars data={growth.map((p, i) => ({ label: monthLabel(p.month), value: p.new_members, highlight: i === growth.length - 1 }))} />
      </ChartCard>
      {events && (
        <ChartCard title={t("dashboard.cards.events_by_month")} subtitle={t("dashboard.cards.year", { year: events.year ?? new Date().getFullYear() })}
          total={String(events.summary.total_events)}>
          <ColumnBars data={events.chart_data.map((p, i) => ({
            label: format(parseISO(`2000-${String(i + 1).padStart(2, "0")}-01`), "MMMMM", { locale }).toUpperCase(),
            value: p.events,
            highlight: i === month,
          }))} />
        </ChartCard>
      )}
      {get<string>("enable_donation_widget") === "true" && stats.financial?.donation_types && (
        <ChartCard title={t("dashboard.charts.donation_types")} subtitle={t("dashboard.charts.income_distribution")}>
          <DonationsPieChart donationTypes={stats.financial.donation_types} />
        </ChartCard>
      )}
    </div>
  )
}
