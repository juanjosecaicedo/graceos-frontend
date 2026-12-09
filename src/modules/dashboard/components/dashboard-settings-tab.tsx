"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { DashboardSettingsFormData } from "../types";
import { useTranslation } from "@/context/i18n-context";
import { SettingsCard } from "@/modules/settings/components/layout/settings-card";
import { SettingsFormSection } from "@/modules/settings/components/layout/settings-form-section";

const WIDGET_FIELDS: Array<{
  name: keyof DashboardSettingsFormData;
  labelKey: string;
  descKey: string;
}> = [
  {
    name: "enable_income_widget",
    labelKey: "settings.dashboard.enable_income_widget_label",
    descKey: "settings.dashboard.enable_income_widget_description",
  },
  {
    name: "enable_expense_widget",
    labelKey: "settings.dashboard.enable_expense_widget_label",
    descKey: "settings.dashboard.enable_expense_widget_description",
  },
  {
    name: "enable_donation_widget",
    labelKey: "settings.dashboard.enable_donation_widget_label",
    descKey: "settings.dashboard.enable_donation_widget_description",
  },
];

interface DashboardSettingsTabProps {
  form: UseFormReturn<DashboardSettingsFormData>;
  onSubmit: (data: DashboardSettingsFormData) => Promise<void>;
}

export default function DashboardSettingsTab({ form, onSubmit }: DashboardSettingsTabProps) {
  const { t } = useTranslation();

  const labels = Object.fromEntries(WIDGET_FIELDS.map(({ name, labelKey }) => [name, labelKey]));

  return (
    <SettingsFormSection form={form} labels={labels} onSubmit={onSubmit}>
      <SettingsCard title={t("settings.dashboard.title")} description={t("settings.dashboard.description")}>
        <FieldGroup>
          {WIDGET_FIELDS.map(({ name, labelKey, descKey }, index) => (
            <div key={name} className="space-y-4">
              {index > 0 && <FieldSeparator />}
              <Controller
                control={form.control}
                name={name}
                render={({ field, fieldState }) => (
                  <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                    <Checkbox
                      id={field.name}
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      aria-invalid={fieldState.invalid}
                    />
                    <FieldContent>
                      <FieldLabel htmlFor={field.name}>{t(labelKey)}</FieldLabel>
                      <FieldDescription>{t(descKey)}</FieldDescription>
                    </FieldContent>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>
          ))}
        </FieldGroup>
      </SettingsCard>
    </SettingsFormSection>
  );
}
