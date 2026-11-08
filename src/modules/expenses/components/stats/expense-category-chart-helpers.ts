import type { CategoryData } from "../../types/stats"

export interface ExpenseCategoryChartProps {
  churchIds?: number[]
  data: CategoryData[]
  isLoading: boolean
  title?: string
  description?: string
  filters?: {
    startDate?: Date
    endDate?: Date
  }
}

export const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
]

export const formatCurrency = (value: number, locale = "es") => {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

