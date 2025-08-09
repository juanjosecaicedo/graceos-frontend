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
}

export interface Donations {
  totalWeek: number
  totalMonth: number
  totalYear: number
  currentMonth: number
  lastMonth: number
  vsPreviousMonth: number
}

export interface Incomes {
  totalWeek: number
  totalMonth: number
  totalYear: number
  currentMonth: number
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
}

export interface EventAttendance {
  eventsByMonth: number
  averageAttendance: number
  eventsByDateRange: number
  activeMembers: number
  currentMonthAverageAttendance: number
  previousMonthAverageAttendance: number
  overallAverageAttendance: number
  growthPercentage: number
}

export interface Financial {
  incomeVsExpenses: IncomeVsExpenses
  donationTypes: DonationTypes
  yearlyTotals: YearlyTotals
  donationStats: DonationStats
  topCampaigns: any[]
  year: number
}

export interface IncomeVsExpenses {
  labels: string[]
  datasets: Dataset[]
  tooltipData: TooltipDaum[]
}

export interface Dataset {
  label: string
  data: number[]
  backgroundColor: string
  borderColor: string
  borderWidth: number
}

export interface TooltipDaum {
  month: string
  incomes: string
  expenses: string
  difference: string
  isProfit: boolean
}

export interface DonationTypes {
  labels: any[]
  datasets: Dataset2[]
  tooltipData: any[]
  legend: any[]
  summary: Summary
}

export interface Dataset2 {
  data: any[]
  backgroundColor: any[]
  borderColor: any[]
  borderWidth: number
}

export interface Summary {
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
