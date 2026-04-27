'use client'

import ExpenseStats from "@/modules/expenses/components/stats";
import IncomesStats from "@/modules/incomes/components/stats";
import { LayoutPage } from "../../layoutPage";
import { ExpenseStatsCards } from "@/modules/expenses/components/stats/expense-stats-cards";
import { IncomeStatsCards } from "@/modules/incomes/components/stats/income-stats-cards";
import ChruchComboboxField from "@/components/Church";
import { useState } from "react";
import FinancialBalance from "./financial-balance";

export default function FinancesStatsPage() {
  const [church, setChurch] = useState<number | undefined>(undefined)

  return (
    <LayoutPage
      permission_view={'view_dashboard'}
      title={'Estadísticas'}
      description={'Estadísticas de ingresos y egresos'}
      breadcrumbs={[
        { label: 'Estadísticas' },
      ]}
    >

      <div>
        <ChruchComboboxField
          type="openField"
          name="church"
          placeholder="Seleccione una iglesia"
          emptyMessage="Seleccione una iglesia"
          className="w-[250px]"
          onChange={setChurch}
          enabledClearButton={true}
        />
      </div>

      <IncomeStatsCards churchId={church} />
      <ExpenseStatsCards churchId={church} />

      <div>
        <FinancialBalance churchId={church} />
      </div>


      <div className="flex flex-col gap-4">
        <IncomesStats churchId={church} />
        <ExpenseStats churchId={church} />
      </div>
    </LayoutPage>
  )
}