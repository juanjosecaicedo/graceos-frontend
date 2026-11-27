"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Field, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { CourseFormData } from "@/modules/schools-training/validations";
import { useTranslation } from "@/context/i18n-context";

export function CoursePublicToggleField({
  form,
}: {
  form: UseFormReturn<CourseFormData>;
}) {
  const { t } = useTranslation();

  return (
    <div className="space-y-2.5">
      <Controller
        control={form.control}
        name="is_public_to_members"
        render={({ field }) => (
          <Field className="flex flex-row items-center justify-between rounded-lg border p-3">
            <div className="space-y-0.5 pr-3">
              <FieldLabel htmlFor={field.name} className="text-sm font-medium">
                {t("schools.form.is_public_to_members_label")}
              </FieldLabel>
              <p className="text-xs text-muted-foreground">
                {t("schools.form.is_public_to_members_description")}
              </p>
            </div>
            <Switch
              id={field.name}
              checked={Boolean(field.value)}
              onCheckedChange={field.onChange}
            />
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="is_under_construction"
        render={({ field }) => (
          <Field className="flex flex-row items-center justify-between rounded-lg border p-3">
            <div className="space-y-0.5 pr-3">
              <FieldLabel htmlFor={field.name} className="text-sm font-medium">
                {t("schools.form.is_under_construction_label")}
              </FieldLabel>
              <p className="text-xs text-muted-foreground">
                {t("schools.form.is_under_construction_description")}
              </p>
            </div>
            <Switch
              id={field.name}
              checked={Boolean(field.value)}
              onCheckedChange={field.onChange}
            />
          </Field>
        )}
      />
    </div>
  );
}
