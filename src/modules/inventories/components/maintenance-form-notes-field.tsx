"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";

interface MaintenanceFormNotesFieldProps {
  value: string;
  onChange: (val: string) => void;
}

export function MaintenanceFormNotesField({
  value,
  onChange,
}: MaintenanceFormNotesFieldProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-1.5">
      <Label htmlFor="maint-notes" className="text-xs font-medium">
        {t("inventories.maintenance_sheet.fields.notes")}
      </Label>
      <Textarea
        id="maint-notes"
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t(
          "inventories.maintenance_sheet.fields.notes_placeholder",
        )}
        className="text-xs resize-none"
      />
    </div>
  );
}

