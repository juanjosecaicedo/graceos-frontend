"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import type { EventFormData } from "@/modules/events/validations";
import { useTranslation } from "@/context/i18n-context";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";

interface Props {
  form: UseFormReturn<EventFormData>;
}

export function EventGuestPublicSwitches({ form }: Props) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border/40">
      <Controller
        control={form.control}
        name="allow_guest_registration"
        render={({ field, fieldState }) => (
          <Field orientation="horizontal" data-invalid={fieldState.invalid} className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-2xs">
            <FieldContent className="space-y-0.5">
              <FieldLabel htmlFor={field.name} className="text-sm font-medium">{t("events.form.allow_guest_registration_label")}</FieldLabel>
              <FieldDescription className="text-xs">{t("events.form.allow_guest_registration_desc")}</FieldDescription>
            </FieldContent>
            <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="is_public"
        render={({ field, fieldState }) => (
          <Field orientation="horizontal" data-invalid={fieldState.invalid} className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-2xs">
            <FieldContent className="space-y-0.5">
              <FieldLabel htmlFor={field.name} className="text-sm font-medium">{t("events.form.is_public_label")}</FieldLabel>
              <FieldDescription className="text-xs">{t("events.form.is_public_desc")}</FieldDescription>
            </FieldContent>
            <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
  );
}
