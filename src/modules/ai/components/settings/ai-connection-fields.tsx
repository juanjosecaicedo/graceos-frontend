"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { AiProviderOption } from "../../types";
import { AiSettingsFormValues } from "../../validations";
import { AiApiKeyField } from "./ai-api-key-field";
import { AiModelSelector } from "./ai-model-selector";

interface Props {
  form: UseFormReturn<AiSettingsFormValues>;
  providers: AiProviderOption[];
  hasStoredKey: boolean;
  keyHint: string | null;
}

/** On/off switch, provider + model and the API key. */
export function AiConnectionFields({ form, providers, hasStoredKey, keyHint }: Props) {
  const { t } = useTranslation();
  const provider = useWatch({ control: form.control, name: "ai_provider" });

  return (
    <div className="flex flex-col gap-5">
      <Controller control={form.control} name="ai_enabled" render={({ field }) => (
        <Field orientation="horizontal" className="rounded-lg border p-4">
          <FieldContent>
            <FieldLabel htmlFor="ai_enabled">{t("ai.settings.enabled")}</FieldLabel>
            <FieldDescription>{t("ai.settings.enabled_description")}</FieldDescription>
          </FieldContent>
          <Switch id="ai_enabled" checked={field.value} onCheckedChange={field.onChange} />
        </Field>
      )} />

      <Controller control={form.control} name="ai_model" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="ai_model">{t("ai.settings.model")}</FieldLabel>
          <AiModelSelector
            providers={providers}
            provider={provider}
            model={field.value}
            invalid={fieldState.invalid}
            onChange={(nextProvider, nextModel) => {
              form.setValue("ai_provider", nextProvider, { shouldDirty: true });
              field.onChange(nextModel);
            }}
          />
          <FieldDescription>{t("ai.settings.model_description")}</FieldDescription>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />

      <AiApiKeyField form={form} hasStoredKey={hasStoredKey} keyHint={keyHint} />
    </div>
  );
}
