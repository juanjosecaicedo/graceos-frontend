"use client";

import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import { FilterButtons } from "@/modules/attendances/components/filter-buttons";
import { PAYMENT_METHODS } from "../../types";

export function MethodField<T extends FieldValues>({ control, name }: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<T, unknown, any>;
  name: FieldPath<T>;
}) {
  const { t } = useTranslation();
  const label = t("eventCollections.money.method");

  return (
    <div className="flex flex-col gap-2">
      <span aria-hidden="true" className="font-semibold">{label}</span>
      <Controller control={control} name={name} render={({ field }) => (
        <FilterButtons
          label={label}
          options={PAYMENT_METHODS.map((value) => ({ value, label: t(`eventCollections.methods.${value}`) }))}
          value={field.value}
          onChange={field.onChange}
        />
      )} />
    </div>
  );
}
