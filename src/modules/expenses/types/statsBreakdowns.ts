export interface YearToDate {
  current_year: string
  current_year_total: number
  current_year_count: number
  previous_year: string
  previous_year_total: number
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

export interface WeeklyPattern {
  day_of_week: number
  day_name: string
  total: number
  count: number
  avg_amount: number
}

export interface Projection {
  current_amount: string
  projected_total: number
  daily_average: number
  days_in_month: number
  days_passed: number
  remaining_days: number
  completion_percentage: number
  comparison_with_previous: ComparisonWithPrevious
}

export interface ComparisonWithPrevious {
  amount: string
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

