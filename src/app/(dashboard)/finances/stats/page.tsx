'use client'

import ExpenseStats from "@/modules/expenses/components/stats";
import IncomesStats from "@/modules/incomes/components/stats";

export default function FinancesStatsPage() {
  return (
    <div>
      <IncomesStats />
      <ExpenseStats />
    </div>
  )
}