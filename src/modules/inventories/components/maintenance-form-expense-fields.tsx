"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { DollarSign } from "lucide-react";
import { MaintenanceFormValues } from "../utils/maintenance-form-data";
import { MaintenanceEvidenceUploader } from "./maintenance-evidence-uploader";
import { MaintenanceSyncFinanceToggle } from "./maintenance-sync-finance-toggle";

interface MaintenanceFormExpenseFieldsProps {
  form: MaintenanceFormValues;
  isEditing: boolean;
  setField: <K extends keyof MaintenanceFormValues>(
    key: K,
    val: MaintenanceFormValues[K],
  ) => void;
}

export function MaintenanceFormExpenseFields({
  form,
  isEditing,
  setField,
}: MaintenanceFormExpenseFieldsProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-3.5 rounded-lg border p-3.5 bg-muted/20">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <DollarSign
            className="size-4 text-emerald-600 shrink-0"
            aria-hidden="true"
          />
          <div>
            <Label
              htmlFor="maint-has-expense"
              className="text-xs font-semibold cursor-pointer"
            >
              {t("inventories.maintenance_sheet.expense.title")}
            </Label>
            <p
              id="maint-has-expense-desc"
              className="text-[11px] text-muted-foreground"
            >
              {t("inventories.maintenance_sheet.expense.description")}
            </p>
          </div>
        </div>
        <Switch
          id="maint-has-expense"
          aria-describedby="maint-has-expense-desc"
          checked={form.hasExpense}
          onCheckedChange={(val) => setField("hasExpense", val)}
        />
      </div>

      {form.hasExpense && (
        <div className="pt-2 space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="expense_amount" className="text-xs font-medium">
              {t("inventories.maintenance_sheet.expense.amount")}{" "}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              id="expense_amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.expenseAmount}
              onChange={(e) => setField("expenseAmount", e.target.value)}
              required={form.hasExpense}
              className="h-9 text-xs"
            />
          </div>

          <MaintenanceEvidenceUploader
            file={form.evidenceFile}
            onFileSelect={(f) => setField("evidenceFile", f)}
          />

          {!isEditing && (
            <MaintenanceSyncFinanceToggle
              checked={form.syncToFinance}
              onCheckedChange={(val) => setField("syncToFinance", val)}
            />
          )}
        </div>
      )}
    </div>
  );
}
