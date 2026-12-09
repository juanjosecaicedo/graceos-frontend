"use client";

import { Controller, type Control } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import type { ChurchSettingsFormData } from "../../validations";
import { SettingsCard } from "../layout/settings-card";

export function ChurchSettingsSocialFields({ control }: { control: Control<ChurchSettingsFormData> }) {
  const { t } = useTranslation();

  return (
    <SettingsCard title={t("settings.church.social_links_title")} description={t("settings.church.social_description")}>
      <div className="grid gap-4 md:grid-cols-2">
        <Controller
          control={control}
          name="facebook_url"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.church.facebook_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.church.facebook_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={control}
          name="instagram_url"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.church.instagram_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.church.instagram_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={control}
          name="tiktok_url"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.church.tiktok_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.church.tiktok_placeholder")} {...field} value={field.value ?? ""} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={control}
          name="youtube_url"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.church.youtube_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.church.youtube_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </SettingsCard>
  );
}
