"use client";

import { useId } from "react";
import { useWatch, Controller, type Control } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { useTranslation } from "@/context/i18n-context";
import { formatMoney } from "../../utils/format";
import type { PartialValues } from "../../validations";
import { MoneyField } from "./money-field";

/** Marca para pagar solo una parte, con lo que queda debiendo. */
export function PartialPayment({ control, total }: { control: Control<PartialValues>; total: number }) {
  const { t, locale } = useTranslation();
  const id = useId();
  const [isPartial, paid] = useWatch({ control, name: ["is_partial", "paid_amount"] });

  return (
    <>
      <Controller control={control} name="is_partial" render={({ field }) => (
        <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-2.5">
          <Checkbox id={id} checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} className="size-5" />
          {t("eventCollections.sell.partial")}
        </label>
      )} />
      {isPartial && (
        <div className="flex flex-col gap-2">
          <MoneyField control={control} name="paid_amount" label={t("eventCollections.sell.paid_today")} />
          <p className="font-medium text-amber-700 dark:text-amber-400">{t("eventCollections.sell.will_owe", { amount: formatMoney(Math.max(total - Number(paid), 0), locale) })}</p>
        </div>
      )}
    </>
  );
}
