"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel, FieldSet, FieldLegend } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { AiSettingsFormValues } from "../../validations";

/** Per-module AI options. New modules that use AI add their switch here. */
export function AiModuleFields({ form }: { form: UseFormReturn<AiSettingsFormValues> }) {
  const { t } = useTranslation();
  const challengeEnabled = useWatch({ control: form.control, name: "ai_daily_challenge_enabled" });

  return (
    <FieldSet>
      <FieldLegend>{t("ai.settings.modules_title")}</FieldLegend>
      <FieldDescription>{t("ai.settings.modules_description")}</FieldDescription>

      <Controller control={form.control} name="ai_daily_challenge_enabled" render={({ field }) => (
        <Field orientation="horizontal" className="rounded-lg border p-4">
          <FieldContent>
            <FieldLabel htmlFor="ai_daily_challenge_enabled">{t("ai.settings.daily_challenge")}</FieldLabel>
            <FieldDescription>{t("ai.settings.daily_challenge_description")}</FieldDescription>
          </FieldContent>
          <Switch id="ai_daily_challenge_enabled" checked={field.value} onCheckedChange={field.onChange} />
        </Field>
      )} />

      {challengeEnabled && (
        <Controller control={form.control} name="ai_daily_challenge_instructions" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="ai_daily_challenge_instructions">{t("ai.settings.instructions")}</FieldLabel>
            <Textarea
              id="ai_daily_challenge_instructions"
              rows={4}
              maxLength={2000}
              placeholder={t("ai.settings.instructions_placeholder")}
              aria-invalid={fieldState.invalid}
              {...field}
            />
            <FieldDescription>{t("ai.settings.instructions_description")}</FieldDescription>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
      )}
    </FieldSet>
  );
}
