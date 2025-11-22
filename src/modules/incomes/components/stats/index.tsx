import { useIncomeStats } from "../../hooks/useIncomeQueries";
import { IncomeCategoryChart } from "./Income-category-chart";
import { IncomeTrendChart } from "./income-trend-chart";

export default function IncomesStats() {
  const { data, isLoading } = useIncomeStats()
  console.log(data)

  return (
    <div>
      <h1>Income Stats</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <IncomeCategoryChart data={data?.data.categories || []} isLoading={isLoading} />
        <IncomeTrendChart data={data?.data.trend || []} isLoading={isLoading} />
      </div>
    </div>
  )
}