"use client";

import ExpenseStats from "@/modules/expenses/components/stats";
import IncomesStats from "@/modules/incomes/components/stats";
import { LayoutPage } from "../../layoutPage";
import { ExpenseStatsCards } from "@/modules/expenses/components/stats/expense-stats-cards";
import { IncomeStatsCards } from "@/modules/incomes/components/stats/income-stats-cards";
import ChruchComboboxField from "@/components/church-field";
import { useEffect, useState } from "react";
import FinancialBalance from "./financial-balance";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const DEFAULT_YEAR = 2026;
const DEFAULT_YEARS = Array.from(
  { length: DEFAULT_YEAR - 2019 },
  (_, i) => DEFAULT_YEAR - i,
);

export default function FinancesStatsPage() {
  const [church, setChurch] = useState<number | undefined>(undefined);
  const [year, setYear] = useState<number>(DEFAULT_YEAR);
  const [years, setYears] = useState<number[]>(DEFAULT_YEARS);

  useEffect(() => {
    const currentYear = new Date().getFullYear();
    setYear(currentYear);
    setYears(Array.from({ length: currentYear - 2019 }, (_, i) => currentYear - i));
  }, []);

  return (
    <LayoutPage
      permission_view={"view_dashboard"}
      title={"Estadísticas"}
      description={"Estadísticas de ingresos y egresos"}
      breadcrumbs={[{ label: "Estadísticas" }]}
    >
      <div className="flex items-center gap-3">
        <ChruchComboboxField
          type="openField"
          placeholder="Seleccione una iglesia"
          emptyMessage="Seleccione una iglesia"
          className="w-[250px]"
          onChange={setChurch}
          enabledClearButton={true}
        />
        <Select
          value={String(year)}
          onValueChange={(val) => setYear(Number(val))}
        >
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="Año" />
          </SelectTrigger>
          <SelectContent>
            {years.map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <IncomeStatsCards churchId={church} year={year} />
      <ExpenseStatsCards churchId={church} year={year} />

      <div>
        <FinancialBalance churchId={church} year={year} />
      </div>

      <div className="flex flex-col gap-4">
        <IncomesStats churchId={church} year={year} />
        <ExpenseStats churchId={church} year={year} />
      </div>
    </LayoutPage>
  );
}
