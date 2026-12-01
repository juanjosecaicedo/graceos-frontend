"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/context/i18n-context";

interface MaintenanceFormPerformerFieldsProps {
  performedByName: string;
  performedAt: string;
  onPerformedByNameChange: (val: string) => void;
  onPerformedAtChange: (val: string) => void;
}

export function MaintenanceFormPerformerFields({
  performedByName,
  performedAt,
  onPerformedByNameChange,
  onPerformedAtChange,
}: MaintenanceFormPerformerFieldsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="space-y-1.5">
        <Label htmlFor="performed_by" className="text-xs font-medium">
          {t("inventories.maintenance_sheet.fields.performed_by")}{" "}
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        </Label>
        <Input
          id="performed_by"
          value={performedByName}
          onChange={(e) => onPerformedByNameChange(e.target.value)}
          placeholder={t(
            "inventories.maintenance_sheet.fields.performed_by_placeholder",
          )}
          required
          className="h-9 text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="performed_at" className="text-xs font-medium">
          {t("inventories.maintenance_sheet.fields.performed_at")}{" "}
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        </Label>
        <Input
          id="performed_at"
          type="date"
          value={performedAt}
          onChange={(e) => onPerformedAtChange(e.target.value)}
          required
          className="h-9 text-xs"
        />
      </div>
    </div>
  );
}

