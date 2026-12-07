"use client"

import { format } from "date-fns"
import type { DateRange } from "react-day-picker"
import { useAuth } from "@/context/auth-context"
import { useTranslation } from "@/context/i18n-context"
import { useClientNow, useDateLocale } from "../../hooks/useClientNow"
import type { Period } from "../../types/period"
import { rangeLabel } from "../../utils/range-label"
import { Segmented } from "../segmented"
import { CreateMenu } from "./create-menu"
import { DateRangeButton } from "./date-range-button"

interface Props {
  period: Period
  range?: DateRange
  onPeriodChange: (period: Period) => void
  onRangeChange: (range?: DateRange) => void
}

const greetingKey = (hour: number) => (hour < 12 ? "morning" : hour < 19 ? "afternoon" : "evening")

export function DashboardHeader({ period, range, onPeriodChange, onRangeChange }: Props) {
  const { t, locale } = useTranslation()
  const { user } = useAuth()
  const dateLocale = useDateLocale()
  const now = useClientNow()
  const pattern = locale === "es" ? "EEEE, d 'de' MMMM" : "EEEE, MMMM d"
  const options = (["week", "month", "year"] as const).map((value) => ({ value, label: t(`dashboard.period.${value}`) }))

  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-h-14">
        {now && (
          <>
            <p className="text-[13px] text-muted-foreground first-letter:uppercase">{format(now, pattern, { locale: dateLocale })}</p>
            <h1 className="text-[26px] font-semibold tracking-tight">
              {t(`dashboard.greeting.${greetingKey(now.getHours())}`, { name: user?.name?.split(" ")[0] ?? "" })}
            </h1>
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          label={t("dashboard.period.label")}
          value={period}
          options={options}
          onChange={(value) => {
            onRangeChange(undefined)
            onPeriodChange(value)
          }}
        />
        {now && <DateRangeButton label={rangeLabel(period, now, dateLocale, range)} range={range} onChange={onRangeChange} />}
        <CreateMenu />
      </div>
    </header>
  )
}
