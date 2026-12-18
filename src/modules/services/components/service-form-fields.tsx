"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { ServiceFormData } from "@/modules/services/validations";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import ChurchField from "@/components/forms/ChurchField";
import { ServiceScheduleFields } from "./service-schedule-fields";
import { ServiceAudienceFields } from "./service-audience-fields";

interface ServiceFormFieldsProps {
  form: UseFormReturn<ServiceFormData>;
  t: (key: string) => string;
}

export function ServiceFormFields({ form, t }: ServiceFormFieldsProps) {
  return (
    <FieldGroup className="space-y-3">
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("services.form.name")}</FieldLabel>
            <Input id={field.name} placeholder={t("services.form.name_placeholder")} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="description"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("services.form.description")}</FieldLabel>
            <Textarea
              id={field.name}
              placeholder={t("services.form.description_placeholder")}
              className="resize-none"
              {...field}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <ServiceScheduleFields form={form} t={t} />
      <ChurchField
        form={form}
        name="church_id"
        label={t("services.form.church")}
        placeholder={t("services.form.select_church")}
      />
      <ServiceAudienceFields form={form} t={t} />
    </FieldGroup>
  );
}
