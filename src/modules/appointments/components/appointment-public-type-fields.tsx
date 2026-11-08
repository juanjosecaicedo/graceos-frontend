"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import * as z from "zod";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import DateTimeField from "@/components/form/date-time-field";
import AppointmentCategoryComboboxField from "@/components/form/appointment-category-field";
import { appointmentPublicFormSchema } from "./appointment-public-schema";

interface Props {
  form: UseFormReturn<z.infer<typeof appointmentPublicFormSchema>>;
  t: (key: string) => string;
}

export function AppointmentPublicTypeFields({ form, t }: Props) {
  return (
    <>
      <Controller
        control={form.control}
        name="type"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="space-y-3">
            <FieldLabel>{t("appointments.form.type_label")}</FieldLabel>
            <RadioGroup value={field.value} onValueChange={field.onChange} className="flex flex-col space-y-1">
              <Field orientation="horizontal" className="flex items-center space-x-3 space-y-0">
                <RadioGroupItem value="in_person" id="type-in_person" />
                <FieldLabel htmlFor="type-in_person" className="font-normal cursor-pointer">
                  {t("appointments.form.type_in_person")}
                </FieldLabel>
              </Field>
              <Field orientation="horizontal" className="flex items-center space-x-3 space-y-0">
                <RadioGroupItem value="virtual" id="type-virtual" />
                <FieldLabel htmlFor="type-virtual" className="font-normal cursor-pointer">
                  {t("appointments.form.type_virtual")}
                </FieldLabel>
              </Field>
            </RadioGroup>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="appointment_category_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="flex flex-col">
            <FieldLabel htmlFor={field.name}>{t("appointments.form.category_label")}</FieldLabel>
            <AppointmentCategoryComboboxField
              type="openField"
              id={field.name}
              value={field.value ? Number(field.value) : undefined}
              onChange={(val) => field.onChange(val ?? "")}
              isPublic={true}
              placeholder={t("appointments.form.category_placeholder")}
              emptyMessage={t("appointments.categories.empty")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <DateTimeField
        form={form}
        name="scheduled_at"
        label={t("appointments.form.scheduled_at_label")}
        placeholder={t("appointments.form.scheduled_at_placeholder")}
        allowPastDates={false}
      />
    </>
  );
}

