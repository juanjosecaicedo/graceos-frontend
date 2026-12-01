import { useExpensesStats } from "../../hooks/useExpensesQueries"
import { ExpenseCategoryChart } from "./expense-category-chart"
import { ExpenseTrendChart } from "./expense-trend-chart"

export default function ExpenseStats({ churchId, year }: { churchId?: number; year?: number }) {
  const { data, isLoading } = useExpensesStats({ churchId, year })

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <ExpenseCategoryChart data={data?.data?.categories || []} isLoading={isLoading} />
      <ExpenseTrendChart data={data?.data?.trend || []} isLoading={isLoading} />
    </div>
  )
}