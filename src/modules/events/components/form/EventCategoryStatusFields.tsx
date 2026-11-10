"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import type { EventFormData } from "@/modules/events/validations";
import { useTranslation } from "@/context/i18n-context";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Props {
  form: UseFormReturn<EventFormData>;
}

export function EventCategoryStatusFields({ form }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={form.control}
        name="category"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("events.form.category_label")}</FieldLabel>
            <Select value={field.value} onValueChange={(val) => field.onChange(val as EventFormData["category"])}>
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
                <SelectValue placeholder={t("events.form.category_placeholder")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="culto">{t("events.categories.culto")}</SelectItem>
                <SelectItem value="conferencia">{t("events.categories.conferencia")}</SelectItem>
                <SelectItem value="retiro">{t("events.categories.retiro")}</SelectItem>
                <SelectItem value="reunión">{t("events.categories.reunion")}</SelectItem>
                <SelectItem value="evento_especial">{t("events.categories.evento_especial")}</SelectItem>
                <SelectItem value="taller">{t("events.categories.taller")}</SelectItem>
                <SelectItem value="otro">{t("events.categories.otro")}</SelectItem>
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="status"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("events.form.status_label")}</FieldLabel>
            <Select value={field.value ?? "draft"} onValueChange={(val) => field.onChange(val as EventFormData["status"])}>
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
                <SelectValue placeholder={t("events.form.status_placeholder")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">{t("events.statuses.draft_label")}</SelectItem>
                <SelectItem value="active">{t("events.statuses.active_label")}</SelectItem>
                <SelectItem value="inactive">{t("events.statuses.inactive_label")}</SelectItem>
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}
