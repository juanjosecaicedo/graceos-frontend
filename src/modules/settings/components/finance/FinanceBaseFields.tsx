"use client";

import type { Control } from "react-hook-form";
import { CurrencySelectField } from "@/components/forms/CurrencySelectField";
import { useTranslation } from "@/context/i18n-context";
import type { FinanceFormData } from "../../validations";

export function FinanceBaseFields({ control }: { control: Control<FinanceFormData> }) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <CurrencySelectField
        control={control}
        name="finance_currency"
        label={t("settings.finance.currency_label")}
        placeholder={t("settings.finance.currency_placeholder")}
      />
    </div>
  );
}
