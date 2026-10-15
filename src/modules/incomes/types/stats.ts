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

export interface YearToDate {
  current_year: number
  current_year_count: number
  previous_year: number
  previous_year_count: number
  difference: number
  percentage_change: number
  trend: string
}

export interface Quarterly {
  quarter: number
  quarter_name: string
  total: number
  count: number
  avg_amount: number
}

export interface Averages {
  total_amount: string
  unique_members: number
  total_donations: number
  avg_per_member: string
  avg_per_donation: string
}

export interface Retention {
  current_month_donors: number
  previous_month_donors: number
  returning_donors: number
  new_donors: number
  retention_rate: number
}

export interface WeeklyPattern {
  day_of_week: number
  day_name: string
  total: number
  count: number
  avg_amount: number
}

export interface Projection {
  current_amount: number
  projected_total: number
  daily_average: number
  days_in_month: number
  days_passed: number
  remaining_days: number
  completion_percentage: number
  comparison_with_previous: ComparisonWithPrevious
}

export interface ComparisonWithPrevious {
  amount: number
  difference: number
  percentage_change: number
  trend: string
}

export interface Weekly {
  week: number
  week_start: string
  total: number
  count: number
  avg_amount: number
}
