"use client";

import React from "react";
import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ChurchField from "@/components/forms/ChurchField";
import { VolunteerOpportunityFormData } from "../validations";
import { useTranslation } from "@/context/i18n-context";

export function VolunteerOpportunityScheduleFields({
  form,
  mode,
}: {
  form: UseFormReturn<VolunteerOpportunityFormData>;
  mode: "create" | "edit";
}) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="start_date"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("volunteering.opportunities.form.start_date_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} type="date" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="end_date"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("volunteering.opportunities.form.end_date_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} type="date" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          control={form.control}
          name="volunteers_needed"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("volunteering.opportunities.form.volunteers_needed_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} type="number" min={1} value={field.value} onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {mode === "edit" && (
          <Controller
            control={form.control}
            name="status"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t("volunteering.opportunities.form.status_label")}</FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
                    <SelectValue placeholder={t("volunteering.opportunities.form.status_placeholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">{t("volunteering.opportunities.status.open")}</SelectItem>
                    <SelectItem value="closed">{t("volunteering.opportunities.status.closed")}</SelectItem>
                    <SelectItem value="completed">{t("volunteering.opportunities.status.completed")}</SelectItem>
                    <SelectItem value="cancelled">{t("volunteering.opportunities.status.cancelled")}</SelectItem>
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        )}
      </div>

      <ChurchField form={form} name="church_id" label={t("volunteering.opportunities.form.church_label")} placeholder={t("volunteering.opportunities.form.church_placeholder")} />
    </>
  );
}

