import { format, subDays, subMonths, subYears, type Locale } from "date-fns"
import type { DateRange } from "react-day-picker"
import type { Period } from "../types/period"

const cap = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)
const short = (date: Date, locale: Locale) => format(date, "d MMM", { locale }).replace(".", "")
const month = (date: Date, locale: Locale) => cap(format(date, "MMM", { locale }).replace(".", ""))

export function rangeLabel(period: Period, now: Date, locale: Locale, custom?: DateRange) {
  if (custom?.from) return `${short(custom.from, locale)} – ${short(custom.to ?? custom.from, locale)}`
  if (period === "week") return `${short(subDays(now, 6), locale)} – ${short(now, locale)}`
  if (period === "year") return `${subYears(now, 5).getFullYear()} – ${now.getFullYear()}`

  const from = subMonths(now, 5)
  const fromYear = from.getFullYear() === now.getFullYear() ? "" : ` ${from.getFullYear()}`
  return `${month(from, locale)}${fromYear} – ${month(now, locale)} ${now.getFullYear()}`
}
