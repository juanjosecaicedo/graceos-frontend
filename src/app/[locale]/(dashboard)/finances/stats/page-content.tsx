"use client";

import { useMemo, useState } from "react";
import ExpenseStats from "@/modules/expenses/components/stats";
import IncomesStats from "@/modules/incomes/components/stats";
import { LayoutPage } from "../../layoutPage";
import { ExpenseStatsCards } from "@/modules/expenses/components/stats/expense-stats-cards";
import { IncomeStatsCards } from "@/modules/incomes/components/stats/income-stats-cards";
import ChruchComboboxField from "@/components/church-field";
import FinancialBalance from "./financial-balance";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";

export default function FinancesStatsPage() {
  const { t } = useTranslation();
  const [church, setChurch] = useState<number | undefined>(undefined);
  const currentYear = useMemo(() => new Date().getFullYear(), []);
  const [year, setYear] = useState<number>(currentYear);

  const years = useMemo(
    () => Array.from({ length: currentYear - 2019 }, (_, i) => currentYear - i),
    [currentYear]
  );

  return (
    <LayoutPage
      permission_view={"view_dashboard"}
      title={t("finances.stats.title")}
      description={t("finances.stats.description")}
      breadcrumbs={[{ label: t("finances.stats.title") }]}
    >
      <div className="flex items-center gap-3">
        <ChruchComboboxField
          type="openField"
          placeholder={t("finances.stats.select_church")}
          emptyMessage={t("finances.stats.select_church")}
          className="w-[250px]"
          asFilter
          onChange={setChurch}
          enabledClearButton={true}
        />
        <Select
          value={String(year)}
          onValueChange={(val) => setYear(Number(val))}
        >
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder={t("finances.stats.year")} />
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
