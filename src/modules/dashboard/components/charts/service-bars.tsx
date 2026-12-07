import { useTranslation } from "@/context/i18n-context"
import type { Root } from "@/types/statistics"
import { ChartCard } from "./chart-card"

export function ServiceBars({ attendance }: { attendance: Root["data"]["event_attendance"] }) {
  const { t, locale } = useTranslation()
  const rows = attendance.weekly_attendance_stats.map((row) => ({
    name: row.service,
    value: row.average_per_meeting ?? row.attendees,
  }))
  const max = Math.max(1, ...rows.map((row) => row.value))

  return (
    <ChartCard title={t("dashboard.cards.attendance_by_service")} subtitle={t("dashboard.cards.per_meeting")}>
      {rows.length === 0 ? (
        <p className="m-auto text-[13px] text-muted-foreground">{t("dashboard.cards.empty")}</p>
      ) : (
        <ul className="flex flex-1 flex-col justify-start gap-3">
          {rows.map((row) => (
            <li key={row.name} className="flex flex-col gap-1.5">
              <span className="flex justify-between gap-3 text-[13px]">
                <span>{row.name}</span>
                <span className="font-semibold tabular-nums">{row.value.toLocaleString(locale)}</span>
              </span>
              <span className="h-2 rounded-full bg-[oklch(0.95_0.005_150)] dark:bg-muted">
                <span className="block h-2 rounded-full bg-primary" style={{ width: `${(row.value / max) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </ChartCard>
  )
}
