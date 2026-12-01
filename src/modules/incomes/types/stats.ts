import type {
  YearToDate,
  Quarterly,
  Averages,
  Retention,
  WeeklyPattern,
  Projection,
  Weekly,
} from "./statsBreakdowns"

export type * from "./statsBreakdowns"

export interface Root {
  data: Data
}

export interface Data {
  total_all_time: number
  current_month: CurrentMonth
  categories: Category[]
  top_donors: unknown[]
  trend: Trend[]
  year_to_date: YearToDate
  quarterly: Quarterly[]
  averages: Averages
  retention: Retention
  weekly_pattern: WeeklyPattern[]
  projection: Projection
  weekly: Weekly[]
}

export interface CurrentMonth {
  total: number
  count: number
  comparison: Comparison
}

export interface Comparison {
  current_month: number
  previous_month: number
  difference: number
  percentage_change: number
  trend: string
}

export interface Category {
  category_id: number
  category_name: string
  category_color: string
  total: number
  count: number
  avg_amount: number
  percentage: number
}

export interface Trend {
  year: number
  month: number
  month_name: string
  total: number
  count: number
  avg_amount: number
}
