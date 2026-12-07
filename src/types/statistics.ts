export interface Root {
  data: Data
}

export interface Data {
  events: Events
  incomes: Incomes
  members: Members
  event_attendance: EventAttendance
  financial: Financial
  area_charts?: AreaChartsCollection
}

export interface AreaChartPoint {
  date: string
  formatted_date?: string
  period?: string
  [key: string]: string | number | undefined
}

export interface AreaChartSeriesConfig {
  label: string
  color: string
}

export interface AreaChartSummary {
  total: number
  average: number
  growth_percentage: number
  peak: {
    date: string | null
    value: number
  }
  series_totals?: Record<string, number>
}

export interface AreaChartFilters {
  start_date: string
  end_date: string
  group_by: "day" | "week" | "month" | "year"
  church_ids: number[]
}

export interface AreaChartData {
  key: string
  title: string
  description: string
  chart_type: "area"
  subtype: "stacked" | "gradient" | "step" | "interactive" | "default"
  x_axis_key: string
  chart_data: AreaChartPoint[]
  chart_config: Record<string, AreaChartSeriesConfig>
  summary: AreaChartSummary
  filters: AreaChartFilters
  meta?: { is_partial: boolean }
}

export type AreaChartsCollection = Record<string, AreaChartData>

export interface Events {
  completed_events: number
  upcoming_events_this_week: number
  total_attendance: number
  events_of_month: number
  total_events_current_month: number
  total_events_previous_month: number
  growth_percentage: number | null
  delta?: number
  average_attendance_per_event: number
  attendance_rate: number
  events_by_month_chart: EventsChartData
}

export interface EventsChartData {
  year?: number
  chart_data: ChartDataEvent[]
  summary: EventSummary
}

export interface ChartDataEvent {
  month: string
  events: number
}

export interface EventSummary {
  total_events: number
  average_per_month: number
  most_active_month: string
  least_active_month: string
  year: number
}

export interface Incomes {
  total_week: number
  total_month: string
  total_year: string
  total_incomes_current_month: number
  total_incomes_previous_month: number
  growth_percentage: number
  vs_previous_month: number
}

export interface Members {
  total_members_current_month: number
  total_members_previous_month: number
  growth_percentage: number
  total_members: number
  active_members?: number
  new_this_month?: number
  new_previous_month?: number
  new_visitors_current?: number
  new_visitors_previous?: number
  visitors_series?: { month: string; visitors: number }[]
  member_growth_chart_data: MemberGrowthChartData
}

export interface MemberGrowthChartData {
  chart_data: MemberChartDatum[]
  summary: MemberGrowthSummary
}

export interface MemberChartDatum {
  month: string
  members: number
  new_members: number
}

export interface MemberGrowthSummary {
  current_total: number
  starting_total: number
  total_growth: number
  growth_percentage: number
  average_monthly_growth: number
  period: string
}

export interface EventAttendance {
  events_by_month: number
  events_by_date_range: number
  active_members: number
  current_month_average_attendance: number
  previous_month_average_attendance: number
  overall_average_attendance: number
  growth_percentage: number
  delta?: number
  monthly_average_series?: { month: string; average: number }[]
  weekly_attendance_stats: WeeklyAttendanceStat[]
}

export interface WeeklyAttendanceStat {
  service: string
  attendees: number
  average_per_meeting?: number
}

export interface Financial {
  income_vs_expenses: IncomeVsExpenses
  donation_types: DonationTypes
  yearly_totals?: YearlyTotals
  donation_stats?: DonationStats
  top_campaigns?: TopCampaign[]
  year: number
}

export interface IncomeVsExpenses {
  tooltip_data: IncomeExpensesTooltip[]
}

export interface IncomeExpensesTooltip {
  month: string
  incomes: number
  expenses: number
  difference: string
  is_profit: boolean
}

export interface DonationTypes {
  tooltip_data: DonationTooltip[]
  legend: DonationLegend[]
  summary: DonationSummary
}

export interface DonationTooltip {
  category: string
  amount: number
  percentage: number
  donation_count: number
  campaign_count: number
  fill: string
}

export interface DonationLegend {
  name: string
  color: string
  percentage: string
  amount: string
}

export interface DonationSummary {
  total: string
  categories_count: number
  total_donations: number
  total_campaigns: number
}

export interface YearlyTotals {
  total_incomes: number
  total_expenses: number
  net_income: number
  is_profit: boolean
  formatted_total_incomes: string
  formatted_total_expenses: string
  formatted_net_income: string
}

export interface DonationStats {
  total_donations: number
  total_amount: number
  average_donation: number
  active_campaigns: number
  completed_goals: number
  top_category: string
  formatted_total_amount: string
  formatted_average_donation: string
}

export interface TopCampaign {
  rank: number
  campaign_id: number
  campaign_name: string
  category_name: string
  goal: number
  total_raised: number
  goal_progress: number
  donation_count: number
  formatted_goal: string
  formatted_total_raised: string
  color: string
}
