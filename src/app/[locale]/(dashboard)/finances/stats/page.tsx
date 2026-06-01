'use client'

import ExpenseStats from "@/modules/expenses/components/stats";
import IncomesStats from "@/modules/incomes/components/stats";
import { LayoutPage } from "../../layoutPage";
import { ExpenseStatsCards } from "@/modules/expenses/components/stats/expense-stats-cards";
import { IncomeStatsCards } from "@/modules/incomes/components/stats/income-stats-cards";
import ChruchComboboxField from "@/components/Church";
import { useState } from "react";
import FinancialBalance from "./financial-balance";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const currentYear = new Date().getFullYear()
const YEARS = Array.from({ length: currentYear - 2019 }, (_, i) => currentYear - i)

export default function FinancesStatsPage() {
  const [church, setChurch] = useState<number | undefined>(undefined)
  const [year, setYear] = useState<number>(currentYear)

  return (
    <LayoutPage
      permission_view={'view_dashboard'}
      title={'Estadísticas'}
      description={'Estadísticas de ingresos y egresos'}
      breadcrumbs={[
        { label: 'Estadísticas' },
      ]}
    >

      <div className="flex items-center gap-3">
        <ChruchComboboxField
          type="openField"
          name="church"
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
            {YEARS.map((y) => (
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
  )
}
