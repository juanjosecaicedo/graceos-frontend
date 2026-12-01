"use client";

import { Controller, type Path, useFormContext } from "react-hook-form";
import { Globe, Phone } from "lucide-react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/components/ui/phone-input";
import type { ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation";
import { useTranslation } from "@/context/i18n-context";

export function GeneralWebContactSection() {
  const form = useFormContext<ChurchConfigFormValues>();
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Controller
        control={form.control}
        name={"general.website_url" as Path<ChurchConfigFormValues>}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5 font-medium">
              <Globe className="size-4 text-primary" />
              {t("churches.config.fields.website_label")}
            </FieldLabel>
            <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("churches.config.fields.website_placeholder")} {...field} value={(field.value as string) ?? ""} />
            <FieldDescription className="text-xs">{t("churches.config.fields.website_desc")}</FieldDescription>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name={"general.phone" as Path<ChurchConfigFormValues>}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5 font-medium">
              <Phone className="size-4 text-primary" />
              {t("churches.config.fields.phone_label")}
            </FieldLabel>
            <PhoneInput id={field.name} aria-invalid={fieldState.invalid} placeholder="+57 300 000 0000" value={(field.value as string) ?? ""} onChange={field.onChange} defaultCountry="CO" />
            <FieldDescription className="text-xs">{t("churches.config.fields.phone_desc")}</FieldDescription>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
  );
}
