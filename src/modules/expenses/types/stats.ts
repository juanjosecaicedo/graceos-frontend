import type {
  YearToDate,
  Quarterly,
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
  categories: CategoryData[]
  top_expenses: TopExpense[]
  trend: Trend[]
  year_to_date: YearToDate
  quarterly: Quarterly[]
  weekly_pattern: WeeklyPattern[]
  projection: Projection
  weekly: Weekly[]
}

export interface CategoryData {
  category_id: number
  avg_amount: number
  category_name: string
  count: number
  percentage: number
  category_color: string
  total: number
}

export interface CurrentMonth {
  total: number
  count: number
  comparison: Comparison
}

export interface Comparison {
  current_month: string
  previous_month: string
  difference: number
  percentage_change: number
  trend: string
}

export interface TopExpense {
  id: number
  name: string
  amount: string
  date: string
  category_name: string
  category_color: string
}

export interface Trend {
  year: number
  month: number
  month_name: string
  total: number
  count: number
  avg_amount: number
}
