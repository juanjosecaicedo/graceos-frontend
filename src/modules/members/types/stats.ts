export interface MemberStats {
  data: {
    totalMembersCurrentMonth: number
    totalMembersPreviousMonth: number
    growthPercentage: number
    totalMembers: number
    memberGrowthChartData: MemberGrowthChartData
    totalBaptized: number
    totalEmployees: number
    totalNewBelievers: number
  }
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
}

export interface Summary {
  currentTotal: number
  startingTotal: number
  totalGrowth: number
  growthPercentage: number
  averageMonthlyGrowth: number
  period: string
}

