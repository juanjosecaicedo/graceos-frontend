export interface Root {
  data: Data
}

export interface Data {
  events: Events
  donations: Donations
  incomes: Incomes
  members: Members
  eventAttendance: EventAttendance
  financial: Financial
}

export interface Events {
  completedEvents: number
  upcomingEventsThisWeek: number
  totalAttendance: number
  eventsOfMonth: number
  totalEventsCurrentMonth: number
  totalEventsPreviousMonth: number
  growthPercentage: number
  averageAttendancePerEvent: number
  attendanceRate: number
  eventsByMonthChart: EventsChartData
}

export interface EventsChartData {
  labels: string[]
  datasets: Dataset[]
  chartData: ChartDataEvent[]
  summary: EventSummary
}

export interface ChartDataEvent {
  month: string
  events: number
}

export interface EventSummary {
  totalEvents: number
  averagePerMonth: number
  mostActiveMonth: string
  leastActiveMonth: string
  year: number
}

export interface Donations {
  totalWeek: number
  totalMonth: string
  totalYear: string
  currentMonth: string
  lastMonth: number
  vsPreviousMonth: number
}

export interface Incomes {
  totalWeek: number
  totalMonth: string
  totalYear: string
  currentMonth: string
  lastMonth: number
  totalIncomesCurrentMonth: number
  totalIncomesPreviousMonth: number
  growthPercentage: number
  vsPreviousMonth: number
}

export interface Members {
  totalMembersCurrentMonth: number
  totalMembersPreviousMonth: number
  growthPercentage: number
  totalMembers: number
  memberGrowthChartData: MemberGrowthChartData
}

export interface MemberGrowthChartData {
  labels: string[]
  datasets: Dataset[]
  chartData: ChartDaum[]
  summary: Summary
}

export interface Dataset {
  label: string
  data: number[]
  backgroundColor: string
  borderColor: string
  borderWidth: number
  fill: boolean
  tension: number
}

export interface ChartDaum {
  month: string
  members: number
  newMembers: number
}

export interface Summary {
  currentTotal: number
  startingTotal: number
  totalGrowth: number
  growthPercentage: number
  averageMonthlyGrowth: number
  period: string
}

export interface EventAttendance {
  eventsByMonth: number
  eventsByDateRange: number
  activeMembers: number
  currentMonthAverageAttendance: number
  previousMonthAverageAttendance: number
  overallAverageAttendance: number
  growthPercentage: number
  weeklyAttendanceStats: WeeklyAttendanceStat[]
}

export interface WeeklyAttendanceStat {
  service: string
  attendees: number
}

export interface Financial {
  incomeVsExpenses: IncomeVsExpenses
  donationTypes: DonationTypes
  yearlyTotals: YearlyTotals
  donationStats: DonationStats
  topCampaigns: TopCampaign[]
  year: number
}

export interface IncomeVsExpenses {
  labels: string[]
  datasets: Dataset2[]
  tooltipData: TooltipDaum[]
}

export interface Dataset2 {
  label: string
  data: number[]
  backgroundColor: string
  borderColor: string
  borderWidth: number
}

export interface TooltipDaum {
  month: string
  incomes: number
  expenses: number
  difference: string
  isProfit: boolean
}

export interface DonationTypes {
  labels: string[]
  datasets: Dataset3[]
  tooltipData: TooltipDaum2[]
  legend: Legend[]
  summary: Summary2
}

export interface Dataset3 {
  data: number[]
  backgroundColor: string[]
  borderColor: string[]
  borderWidth: number
}

export interface TooltipDaum2 {
  category: string
  amount: number
  percentage: number
  donationCount: number
  campaignCount: number
  fill: string
}

export interface Legend {
  name: string
  color: string
  percentage: string
  amount: string
}

export interface Summary2 {
  total: string
  categoriesCount: number
  totalDonations: number
  totalCampaigns: number
}

export interface YearlyTotals {
  totalIncomes: number
  totalExpenses: number
  netIncome: number
  isProfit: boolean
  formattedTotalIncomes: string
  formattedTotalExpenses: string
  formattedNetIncome: string
}

export interface DonationStats {
  totalDonations: number
  totalAmount: number
  averageDonation: number
  activeCampaigns: number
  completedGoals: number
  topCategory: string
  formattedTotalAmount: string
  formattedAverageDonation: string
}

export interface TopCampaign {
  rank: number
  campaignId: number
  campaignName: string
  categoryName: string
  goal: number
  totalRaised: number
  goalProgress: number
  donationCount: number
  formattedGoal: string
  formattedTotalRaised: string
  color: string
}
