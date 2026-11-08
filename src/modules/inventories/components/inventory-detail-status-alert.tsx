"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";
import { formatInventoryNumber } from "../utils/format";

interface Props {
  expenseRatio: number;
  totalExpenses: number;
  locale: string;
  t: (key: string, values?: Record<string, string | number>) => string;
}

export function InventoryDetailStatusAlert({ expenseRatio, totalExpenses, locale, t }: Props) {
  if (expenseRatio < 60) return null;

  return (
    <Alert variant="destructive" className="border-amber-500/50 bg-amber-500/10 text-amber-900 dark:text-amber-200">
      <AlertTriangle className="size-4 text-amber-600" aria-hidden="true" />
      <AlertTitle className="text-xs font-semibold">{t("inventories.detail.tco_alert.title")}</AlertTitle>
      <AlertDescription className="text-xs">
        {t("inventories.detail.tco_alert.description", {
          expenses: `$${formatInventoryNumber(totalExpenses, locale)}`,
          ratio: `${expenseRatio.toFixed(1)}%`,
        })}
      </AlertDescription>
    </Alert>
  );
}

