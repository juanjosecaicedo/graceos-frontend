"use client"

import { Controller, UseFormReturn, useWatch } from "react-hook-form"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { CurrencySelectField } from "@/components/forms/CurrencySelectField"
import PriceField from "@/components/form/price-field"
import { useTranslation } from "@/context/i18n-context"
import { SALARY_TYPE_LABELS, SalaryType } from "../../types"
import type { ContractFormValues } from "../../validations"

interface Props {
  form: UseFormReturn<ContractFormValues>
}

export function ContractCompensationFields({ form }: Props) {
  const { t } = useTranslation()
  const watchedCurrency = useWatch({
    control: form.control,
    name: "salary_currency",
  })

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <PriceField
            form={form}
            name="salary"
            label={t("contracts.form.salary")}
            currency={watchedCurrency || "COP"}
          />
          {form.formState.errors.salary && (
            <FieldError errors={[form.formState.errors.salary]} />
          )}
        </div>

        <Field>
          <FieldLabel htmlFor="salary_type">{t("contracts.form.frequency")}</FieldLabel>
          <Controller
            name="salary_type"
            control={form.control}
            render={({ field }) => (
              <Select value={field.value || "monthly"} onValueChange={field.onChange}>
                <SelectTrigger id="salary_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(SALARY_TYPE_LABELS) as SalaryType[]).map((type) => (
                    <SelectItem key={type} value={type}>
                      {t(SALARY_TYPE_LABELS[type])}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
      </div>

      <CurrencySelectField
        form={form}
        name="salary_currency"
        label={t("contracts.form.currency")}
      />
    </>
  )
}

