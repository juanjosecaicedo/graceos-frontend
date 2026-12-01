import type { Trend } from "../../types/stats"

export interface MonthlyData {
  month: string
  month_name: string
  total: number
  count: number
  avg_amount: number
}

export interface IncomeTrendChartProps {
  churchIds?: number[]
  data: Trend[]
  isLoading: boolean
  months?: number
  title?: string
  description?: string
}

export const formatCurrency = (value: number, locale: string) => {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export const formatMonthShort = (year: number, month: number, locale: string) => {
  const date = new Date(year, month - 1, 1)
  const shortMonth = new Intl.DateTimeFormat(locale === "en" ? "en-US" : "es-ES", { month: "short" })
    .format(date)
    .replace(/\.$/, "")
  return `${shortMonth.charAt(0).toUpperCase()}${shortMonth.slice(1)} ${year}`
}

export const formatMonthLong = (year: number, month: number, locale: string) => {
  const date = new Date(year, month - 1, 1)
  const longMonth = new Intl.DateTimeFormat(locale === "en" ? "en-US" : "es-ES", { month: "long", year: "numeric" }).format(date)
  return `${longMonth.charAt(0).toUpperCase()}${longMonth.slice(1)}`
}

export const calculateTrend = (data: MonthlyData[]) => {
  if (data.length < 2) return { percentage: 0, direction: "neutral" as const }
  const lastMonth = Number(data[data.length - 1].total)
  const previousMonth = Number(data[data.length - 2].total)
  if (previousMonth === 0) return { percentage: 0, direction: "neutral" as const }
  const percentage = ((lastMonth - previousMonth) / previousMonth) * 100
  return {
    percentage: Math.abs(Math.round(percentage * 100) / 100),
    direction: percentage >= 0 ? ("up" as const) : ("down" as const),
  }
}

