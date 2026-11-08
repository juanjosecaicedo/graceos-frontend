"use client";

import { Button } from "@/components/ui/button";
import { AlertDialogCancel, AlertDialogFooter } from "@/components/ui/alert-dialog";
import { Controller, UseFormReturn } from "react-hook-form";
import { LoadDefaultTemplatesFormData } from "@/modules/communication-templates/validations";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import ChruchComboboxField from "@/components/church-field";
import { useTranslation } from "@/context/i18n-context";

interface LoadDefaultTemplatesFormProps {
  form: UseFormReturn<LoadDefaultTemplatesFormData>;
  onSubmit: (data: LoadDefaultTemplatesFormData) => void;
  loading: boolean;
}

export function LoadDefaultTemplatesForm({
  form,
  onSubmit,
  loading,
}: LoadDefaultTemplatesFormProps) {
  const { t } = useTranslation();

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
      <FieldGroup>
        <Controller
          control={form.control}
          name="church_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("communication_templates.form.church_label")}
              </FieldLabel>
              <ChruchComboboxField
                type="openField"
                aria-invalid={fieldState.invalid}
                value={field.value ? Number(field.value) : undefined}
                onChange={(val) => field.onChange(val ? Number(val) : undefined)}
                placeholder={t("communication_templates.form.church_placeholder")}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>
      <AlertDialogFooter className="pt-2">
        <AlertDialogCancel type="button">
          {t("communication_templates.form.btn_cancel")}
        </AlertDialogCancel>
        <Button type="submit" disabled={loading}>
          {loading
            ? t("communication_templates.form.btn_saving")
            : t("communication_templates.actions.load_defaults")}
        </Button>
      </AlertDialogFooter>
    </form>
  );
}

