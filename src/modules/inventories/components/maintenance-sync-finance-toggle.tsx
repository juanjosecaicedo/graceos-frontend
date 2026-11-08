"use client";

import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";

interface MaintenanceSyncFinanceToggleProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export function MaintenanceSyncFinanceToggle({
  checked,
  onCheckedChange,
}: MaintenanceSyncFinanceToggleProps) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-between gap-3 pt-1 border-t">
      <div className="space-y-0.5">
        <Label
          htmlFor="maint-sync-finance"
          className="text-xs font-medium cursor-pointer"
        >
          {t("inventories.maintenance_sheet.expense.sync_finance")}
        </Label>
        <p
          id="maint-sync-finance-desc"
          className="text-[10px] text-muted-foreground"
        >
          {t("inventories.maintenance_sheet.expense.sync_finance_description")}
        </p>
      </div>
      <Switch
        id="maint-sync-finance"
        aria-describedby="maint-sync-finance-desc"
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
    </div>
  );
}

