export interface Root {
  data: Data
}

export interface Data {
  totalAllTime: number
  currentMonth: CurrentMonth
  categories: CategoryData[]
  topExpenses: TopExpense[]
  trend: Trend[]
  yearToDate: YearToDate
  quarterly: Quarterly[]
  weeklyPattern: WeeklyPattern[]
  projection: Projection
  weekly: any[]
}

export interface CategoryData {
  categoryId: number
  avgAmount: number
  categoryName: string
  count: number
  percentage: number
  categoryColor: string
  total: number
}

export interface CurrentMonth {
  total: number
  count: number
  comparison: Comparison
}

export interface Comparison {
  currentMonth: string
  previousMonth: string
  difference: number
  percentageChange: number
  trend: string
}

export interface TopExpense {
  id: number
  name: string
  amount: string
  date: string
  categoryName: string
  categoryColor: string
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
  currentYear: string
  currentYearCount: number
  previousYear: string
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

export interface WeeklyPattern {
  dayOfWeek: number
  dayName: string
  total: number
  count: number
  avgAmount: number
}

export interface Projection {
  currentAmount: string
  projectedTotal: number
  dailyAverage: number
  daysInMonth: number
  daysPassed: number
  remainingDays: number
  completionPercentage: number
  comparisonWithPrevious: ComparisonWithPrevious
}

export interface ComparisonWithPrevious {
  amount: string
  difference: number
  percentageChange: number
  trend: string
}
