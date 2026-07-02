export interface Statistics {
  currentMonth: string
  lastMonth: string | null
  vsPreviousMonth: number
  totalMonth: string
  totalWeek: string
  totalYear: string
}

export interface StIncomes extends Statistics {
  totalIncomesCurrentMonth: number
  growthPercentage: number
}

export interface StatisticsResponse {
  incomes: StIncomes
  expenses: Statistics
  donations: Statistics
}
