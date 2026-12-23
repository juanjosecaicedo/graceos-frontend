export type StatTone = "up" | "down" | "neutral"

export type StatCardTone = "default" | "positive" | "negative" | "warning"

export interface StatDelta {
  text: string
  tone: StatTone
}

const MIN_PERCENT_BASE = 20

export const signed = (value: number, locale: string, suffix = "") => {
  const sign = value > 0 ? "+" : value < 0 ? "−" : ""
  return `${sign}${Math.abs(value).toLocaleString(locale, { maximumFractionDigits: 1 })}${suffix}`
}

export const toneOf = (value: number): StatTone => (value > 0 ? "up" : value < 0 ? "down" : "neutral")

export function buildDelta(current: number, previous: number, locale: string): StatDelta {
  const diff = current - previous
  const text =
    previous >= MIN_PERCENT_BASE
      ? signed((diff / previous) * 100, locale, "%")
      : signed(diff, locale)

  return { text, tone: toneOf(diff) }
}

export const STAT_TONE_CLASS: Record<StatTone, string> = {
  up: "text-[oklch(0.5_0.14_150)] dark:text-[oklch(0.75_0.14_150)]",
  down: "text-[oklch(0.55_0.2_27)] dark:text-[oklch(0.72_0.17_27)]",
  neutral: "text-muted-foreground",
}

export const STAT_CARD_TONE_CLASS: Record<StatCardTone, string> = {
  default: "text-foreground",
  positive: "text-[oklch(0.5_0.14_150)] dark:text-[oklch(0.75_0.14_150)]",
  negative: "text-[oklch(0.55_0.2_27)] dark:text-[oklch(0.72_0.17_27)]",
  warning: "text-amber-600 dark:text-amber-400",
}
