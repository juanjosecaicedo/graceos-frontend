export interface Root {
  data: Data
}

export interface Data {
  totalAllTime: number
  currentMonth: CurrentMonth
  categories: Category[]
  topDonors: any[]
  trend: Trend[]
  yearToDate: YearToDate
  quarterly: Quarterly[]
  averages: Averages
  retention: Retention
  weeklyPattern: WeeklyPattern[]
  projection: Projection
  weekly: Weekly[]
}

export interface CurrentMonth {
  total: number
  count: number
  comparison: Comparison
}

export interface Comparison {
  currentMonth: number
  previousMonth: number
  difference: number
  percentageChange: number
  trend: string
}

export interface Category {
  categoryId: number
  categoryName: string
  categoryColor: string
  total: number
  count: number
  avgAmount: number
  percentage: number
}

export interface Trend {
  year: number
  month: number
  monthName: string
  total: number
  count: number
  avgAmount: number
}

export interface YearToDate {
  currentYear: number
  currentYearCount: number
  previousYear: number
  previousYearCount: number
  difference: number
  percentageChange: number
  trend: string
}

export interface Quarterly {
  quarter: number
  quarterName: string
  total: number
  count: number
  avgAmount: number
}

export interface Averages {
  totalAmount: string
  uniqueMembers: number
  totalDonations: number
  avgPerMember: string
  avgPerDonation: string
}

export interface Retention {
  currentMonthDonors: number
  previousMonthDonors: number
  returningDonors: number
  newDonors: number
  retentionRate: number
}

export interface WeeklyPattern {
  dayOfWeek: number
  dayName: string
  total: number
  count: number
  avgAmount: number
}

export interface Projection {
  currentAmount: number
  projectedTotal: number
  dailyAverage: number
  daysInMonth: number
  daysPassed: number
  remainingDays: number
  completionPercentage: number
  comparisonWithPrevious: ComparisonWithPrevious
}

export interface ComparisonWithPrevious {
  amount: number
  difference: number
  percentageChange: number
  trend: string
}

export interface Weekly {
  week: number
  weekStart: string
  total: number
  count: number
  avgAmount: number
}
