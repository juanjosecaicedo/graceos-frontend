"use client";

import { KeyRoundIcon } from "lucide-react";
import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/context/i18n-context";
import { AiSettingsFormValues } from "../../validations";

interface Props {
  form: UseFormReturn<AiSettingsFormValues>;
  hasStoredKey: boolean;
  keyHint: string | null;
}

/**
 * Write-only key field: the saved key never comes back from the server, only
 * its last characters. Leaving the field empty keeps the saved key.
 */
export function AiApiKeyField({ form, hasStoredKey, keyHint }: Props) {
  const { t } = useTranslation();
  const removing = useWatch({ control: form.control, name: "remove_api_key" });

  return (
    <Controller control={form.control} name="api_key" render={({ field, fieldState }) => (
      <Field data-invalid={fieldState.invalid}>
        <div className="flex items-center justify-between gap-2">
          <FieldLabel htmlFor="api_key">{t("ai.settings.api_key")}</FieldLabel>
          {hasStoredKey && !removing && (
            <Badge variant="secondary">{t("ai.settings.api_key_saved", { hint: keyHint ?? "" })}</Badge>
          )}
        </div>
        <InputGroup>
          <InputGroupAddon>
            <KeyRoundIcon />
          </InputGroupAddon>
          <InputGroupInput
            id="api_key"
            type="password"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={fieldState.invalid}
            placeholder={t(hasStoredKey ? "ai.settings.api_key_replace" : "ai.settings.api_key_placeholder")}
            {...field}
          />
        </InputGroup>
        <FieldDescription>{t("ai.settings.api_key_description")}</FieldDescription>
        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        {hasStoredKey && (
          <Controller control={form.control} name="remove_api_key" render={({ field: remove }) => (
            <div className="flex items-center gap-2">
              <Checkbox id="remove_api_key" checked={remove.value} onCheckedChange={(v) => remove.onChange(v === true)} />
              <Label htmlFor="remove_api_key" className="font-normal text-muted-foreground">
                {t("ai.settings.api_key_remove")}
              </Label>
            </div>
          )} />
        )}
      </Field>
    )} />
  );
}
