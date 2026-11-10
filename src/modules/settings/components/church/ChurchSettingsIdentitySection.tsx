"use client";

import { Controller, type Control } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import type { ChurchSettingsFormData } from "../../validations";

export function ChurchSettingsIdentitySection({ control }: { control: Control<ChurchSettingsFormData> }) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <Controller
          control={control}
          name="app_name"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.church.name_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.church.name_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={control}
          name="app_email"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.church.email_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} type="email" placeholder={t("settings.church.email_placeholder")} {...field} value={field.value ?? ""} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <Controller
        control={control}
        name="app_address"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.church.address_label")}</FieldLabel>
            <Textarea id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.church.address_placeholder")} rows={3} {...field} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Controller
          control={control}
          name="app_phone"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.church.phone_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.church.phone_placeholder")} {...field} value={field.value ?? ""} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={control}
          name="website_url"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.church.website_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.church.website_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </>
  );
}
