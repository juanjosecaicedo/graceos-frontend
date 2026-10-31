"use client";

import { useIncomeStats } from "../../hooks/useIncomeQueries";
import { IncomeCategoryChart } from "./Income-category-chart";
import { IncomeTrendChart } from "./income-trend-chart";

export default function IncomesStats({
  churchId,
  year,
}: {
  churchId?: number;
  year?: number;
}) {
  const { data, isLoading } = useIncomeStats({ churchId, year });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <IncomeCategoryChart
        data={data?.data.categories || []}
        isLoading={isLoading}
      />
      <IncomeTrendChart data={data?.data.trend || []} isLoading={isLoading} />
    </div>
  );
}
