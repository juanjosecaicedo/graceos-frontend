"use client";

import { Controller, type Control } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import type { SmtpFormValues } from "../../validations";

export function SmtpSenderFields({ control }: { control: Control<SmtpFormValues> }) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={control}
        name="smtp_from_email"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.smtp.from_email_label")}</FieldLabel>
            <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.smtp.from_email_placeholder")} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="smtp_from_name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.smtp.from_name_label")}</FieldLabel>
            <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.smtp.from_name_placeholder")} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}
