"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { LayoutDashboard } from "lucide-react";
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <LayoutDashboard className="h-5 w-5" />
          <span>{t("settings.dashboard.title")}</span>
        </CardTitle>
        <CardDescription>{t("settings.dashboard.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? t("common.save") + "..." : t("common.save")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
