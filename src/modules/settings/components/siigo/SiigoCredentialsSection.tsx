"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import type { FinanceFormData } from "../../validations";

interface Props {
  form: UseFormReturn<FinanceFormData>;
  username?: string;
  accessKey?: string;
  loadingMetadata: boolean;
  onLoadMetadata: () => void;
}

export function SiigoCredentialsSection({ form, username, accessKey, loadingMetadata, onLoadMetadata }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <Controller
          control={form.control}
          name="finance_siigo_config.username"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.finance.siigo_username_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.finance.siigo_username_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="finance_siigo_config.access_key"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.finance.siigo_access_key_label")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} type="password" placeholder={t("settings.finance.siigo_access_key_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" onClick={onLoadMetadata} disabled={loadingMetadata || !username || !accessKey}>
          {loadingMetadata ? t("settings.finance.siigo_loading") : t("settings.finance.siigo_load_button")}
        </Button>
      </div>
    </>
  );
}
