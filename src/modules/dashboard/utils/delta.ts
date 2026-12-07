export type Tone = "up" | "down" | "neutral"

export interface Delta {
  text: string
  tone: Tone
}

/** Bases menores que esta se comparan en valor absoluto: un % sería engañoso. */
const MIN_PERCENT_BASE = 20

export const signed = (value: number, locale: string, suffix = "") => {
  const sign = value > 0 ? "+" : value < 0 ? "−" : ""
  return `${sign}${Math.abs(value).toLocaleString(locale, { maximumFractionDigits: 1 })}${suffix}`
}

export const toneOf = (value: number): Tone => (value > 0 ? "up" : value < 0 ? "down" : "neutral")

export function buildDelta(current: number, previous: number, locale: string): Delta {
  const diff = current - previous
  const text =
    previous >= MIN_PERCENT_BASE
      ? signed((diff / previous) * 100, locale, "%")
      : signed(diff, locale)

  return { text, tone: toneOf(diff) }
}

export const TONE_CLASS: Record<Tone, string> = {
  up: "text-[oklch(0.5_0.14_150)] dark:text-[oklch(0.75_0.14_150)]",
  down: "text-[oklch(0.55_0.2_27)] dark:text-[oklch(0.72_0.17_27)]",
  neutral: "text-muted-foreground",
}
