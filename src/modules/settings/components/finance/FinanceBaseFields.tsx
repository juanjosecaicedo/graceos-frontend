"use client";

import { Controller, type Control } from "react-hook-form";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { CurrencySelectField } from "@/components/forms/CurrencySelectField";
import { useTranslation } from "@/context/i18n-context";
import type { FinanceFormData } from "../../validations";

export function FinanceBaseFields({ control }: { control: Control<FinanceFormData> }) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <CurrencySelectField
          control={control}
          name="finance_currency"
          label={t("settings.finance.currency_label")}
          placeholder={t("settings.finance.currency_placeholder")}
        />
        <Controller
          control={control}
          name="finance_tithe_percentage"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.finance.tithe_label")}</FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                type="number"
                min="0"
                max="100"
                {...field}
                onChange={(e) => field.onChange(Number(e.target.value))}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <Separator />

      <Controller
        control={control}
        name="finance_enable_online_donations"
        render={({ field, fieldState }) => (
          <Field orientation="horizontal" data-invalid={fieldState.invalid} className="flex items-center justify-between">
            <FieldContent className="space-y-0.5">
              <FieldLabel htmlFor={field.name}>{t("settings.finance.online_donations_label")}</FieldLabel>
              <FieldDescription>{t("settings.finance.online_donations_description")}</FieldDescription>
            </FieldContent>
            <Switch id={field.name} aria-invalid={fieldState.invalid} checked={field.value} onCheckedChange={field.onChange} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}
