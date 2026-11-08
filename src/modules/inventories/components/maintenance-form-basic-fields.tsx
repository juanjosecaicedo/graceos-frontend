"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/context/i18n-context";
import { MaintenanceFormValues } from "../utils/maintenance-form-data";
import { MaintenanceFormPerformerFields } from "./maintenance-form-performer-fields";
import { MaintenanceFormTypeStatus } from "./maintenance-form-type-status";

interface MaintenanceFormBasicFieldsProps {
  form: MaintenanceFormValues;
  setField: <K extends keyof MaintenanceFormValues>(
    key: K,
    val: MaintenanceFormValues[K],
  ) => void;
}

export function MaintenanceFormBasicFields({
  form,
  setField,
}: MaintenanceFormBasicFieldsProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="maint-title" className="text-xs font-medium">
          {t("inventories.maintenance_sheet.fields.title")}{" "}
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        </Label>
        <Input
          id="maint-title"
          value={form.title}
          onChange={(e) => setField("title", e.target.value)}
          placeholder={t(
            "inventories.maintenance_sheet.fields.title_placeholder",
          )}
          required
          className="h-9 text-xs"
        />
      </div>

      <MaintenanceFormTypeStatus
        type={form.type}
        status={form.status}
        onTypeChange={(type) => setField("type", type)}
        onStatusChange={(status) => setField("status", status)}
      />

      <MaintenanceFormPerformerFields
        performedByName={form.performedByName}
        performedAt={form.performedAt}
        onPerformedByNameChange={(val) => setField("performedByName", val)}
        onPerformedAtChange={(val) => {
          setField("performedAt", val);
          if (!form.createTask) setField("taskDueDate", val);
        }}
      />
    </div>
  );
}
