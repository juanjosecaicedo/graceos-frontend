"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { ServiceFormData } from "@/modules/services/validations";
import {
  SERVICE_TARGET_AUDIENCES,
  ServiceTargetAudience,
} from "@/modules/services/types";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NotificationRecipientsField } from "@/components/form/notification-recipients-field";

interface ServiceAudienceFieldsProps {
  form: UseFormReturn<ServiceFormData>;
  t: (key: string) => string;
}

export function ServiceAudienceFields({ form, t }: ServiceAudienceFieldsProps) {
  const churchId = useWatch({ control: form.control, name: "church_id" });

  return (
    <div className="space-y-3 rounded-lg border border-border bg-muted/20 p-3">
      <div className="space-y-0.5">
        <p className="text-sm font-medium">{t("services.form.audience_section")}</p>
        <p className="text-xs text-muted-foreground">
          {t("services.form.audience_section_description")}
        </p>
      </div>

      <Controller
        control={form.control}
        name="target_audience"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("services.form.target_audience")}
            </FieldLabel>
            <Select
              value={field.value ?? "general"}
              onValueChange={(val) => field.onChange(val as ServiceTargetAudience)}
            >
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
                <SelectValue placeholder={t("services.form.target_audience_placeholder")} />
              </SelectTrigger>
              <SelectContent>
                {SERVICE_TARGET_AUDIENCES.map((audience) => (
                  <SelectItem key={audience} value={audience}>
                    {t(`services.target_audience.${audience}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <NotificationRecipientsField form={form} churchId={churchId} />
    </div>
  );
}
