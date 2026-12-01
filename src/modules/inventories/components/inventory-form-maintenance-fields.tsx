"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import DateField from "@/components/form/date-field";
import { Wrench } from "lucide-react";
import { InventoryFormData } from "../validations";

interface Props {
  form: UseFormReturn<InventoryFormData>;
  isSubmitting?: boolean;
  t: (key: string) => string;
}

export function InventoryFormMaintenanceFields({ form, isSubmitting = false, t }: Props) {
  const requiresMaintenance = useWatch({ control: form.control, name: "requires_maintenance" });

  return (
    <>
      <Controller
        name="description" control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("inventories.fields.description")}</FieldLabel>
            <Textarea {...field} id={field.name} rows={3} placeholder={t("inventories.fields.description_placeholder")} className="resize-none" disabled={isSubmitting} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <div className="rounded-xl border p-4 bg-muted/20 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Wrench className="size-4 text-primary shrink-0" aria-hidden="true" />
            <div>
              <Label htmlFor="requires_maintenance" className="text-xs font-semibold cursor-pointer">{t("inventories.fields.requires_maintenance")}</Label>
              <p id="requires_maintenance_desc" className="text-[11px] text-muted-foreground">{t("inventories.fields.requires_maintenance_description")}</p>
            </div>
          </div>
          <Controller
            name="requires_maintenance" control={form.control}
            render={({ field }) => (
              <Switch id="requires_maintenance" aria-describedby="requires_maintenance_desc" checked={Boolean(field.value)} onCheckedChange={field.onChange} disabled={isSubmitting} />
            )}
          />
        </div>

        {requiresMaintenance && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
            <Controller
              name="maintenance_frequency_days" control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("inventories.fields.maintenance_frequency_days")}</FieldLabel>
                  <Input {...field} id={field.name} type="number" min="1" placeholder={t("inventories.fields.maintenance_frequency_placeholder")} disabled={isSubmitting} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : undefined)} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <DateField form={form} name="next_maintenance_at" label={t("inventories.fields.next_maintenance_at")} placeholder={t("forms.date_field.placeholder")} disabled={isSubmitting} />
          </div>
        )}
      </div>

      <Controller
        name="notes" control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("inventories.fields.notes")}</FieldLabel>
            <Textarea {...field} id={field.name} rows={3} placeholder={t("inventories.fields.notes_placeholder")} className="resize-none" disabled={isSubmitting} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}

