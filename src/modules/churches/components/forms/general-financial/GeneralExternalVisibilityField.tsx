"use client";

import { Controller, useFormContext } from "react-hook-form";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import type { ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation";
import { useTranslation } from "@/context/i18n-context";

export function GeneralExternalVisibilityField() {
  const form = useFormContext<ChurchConfigFormValues>();
  const { t } = useTranslation();

  return (
    <Controller
      control={form.control}
      name="general.enable_external_events_visibility"
      render={({ field, fieldState }) => (
        <Field orientation="horizontal" data-invalid={fieldState.invalid} className="items-start justify-between gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/30">
          <div className="flex gap-3.5 items-start">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Eye className="size-4" />
            </div>
            <FieldContent className="space-y-1">
              <div className="flex items-center gap-2">
                <FieldLabel htmlFor={field.name} className="text-sm font-semibold cursor-pointer">
                  {t("churches.config.external_visibility.label")}
                </FieldLabel>
                <Badge variant={field.value ? "default" : "outline"} className="text-[10px] px-1.5 py-0">
                  {field.value ? t("churches.config.external_visibility.visible") : t("churches.config.external_visibility.hidden")}
                </Badge>
              </div>
              <FieldDescription className="text-xs text-muted-foreground leading-normal">
                {t("churches.config.external_visibility.desc")}
              </FieldDescription>
            </FieldContent>
          </div>
          <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} aria-invalid={fieldState.invalid} className="mt-0.5" />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
