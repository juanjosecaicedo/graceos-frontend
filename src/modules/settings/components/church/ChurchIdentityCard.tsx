"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { DEFAULT_PRIMARY_COLOR } from "@/lib/color-utils";
import type { ChurchSettingsFormData } from "../../validations";
import { ColorPicker } from "../color-picker";
import { SettingsCard } from "../layout/settings-card";
import { ChurchLogoField } from "./ChurchLogoField";
import { ChurchTextField } from "./ChurchTextField";

export function ChurchIdentityCard({ form }: { form: UseFormReturn<ChurchSettingsFormData> }) {
  const { t } = useTranslation();

  return (
    <SettingsCard title={t("settings.church.identity_title")} description={t("settings.church.identity_description")}>
      <ChurchLogoField form={form} />
      <div className="grid gap-4 md:grid-cols-2">
        <ChurchTextField
          control={form.control}
          name="app_name"
          label={t("settings.church.name_label")}
          placeholder={t("settings.church.name_placeholder")}
        />
        <Controller
          control={form.control}
          name="app_primary_color"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.church.primary_color_label")}</FieldLabel>
              <ColorPicker value={field.value ?? DEFAULT_PRIMARY_COLOR} onChange={field.onChange} />
              <FieldDescription>{t("settings.church.primary_color_description")}</FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </SettingsCard>
  );
}
