import { Controller, UseFormReturn } from "react-hook-form"
import { Input } from "@/components/ui/input"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import DateField from "@/components/form/date-field"
import ChruchComboboxField from "@/components/church-field"
import PriceField from "@/components/form/price-field"
import type { IncomeFormData } from "@/modules/incomes/validations"
import type { TFunction } from "@/context/i18n-context"
import { IncomeCategoryPopover } from "./income-category-popover"
import { IncomeFormDonorFields } from "./income-form-donor-fields"

interface IncomeFormFieldsProps {
  form: UseFormReturn<IncomeFormData>
  incomeCategories: { id: number; name: string }[]
  categoryOpen: boolean
  setCategoryOpen: (open: boolean) => void
  comboboxId: string
  watchedChurchId?: number
  t: TFunction
}

export function IncomeFormFields({
  form, incomeCategories, categoryOpen, setCategoryOpen, comboboxId, watchedChurchId, t,
}: IncomeFormFieldsProps) {
  return (
    <>
      <div className="space-y-4">
        <Controller
          control={form.control}
          name="churchId"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("incomes.form.church")}</FieldLabel>
              <ChruchComboboxField type="openField" id={field.name} aria-invalid={fieldState.invalid} value={field.value ? Number(field.value) : undefined} onChange={(val) => field.onChange(val ? Number(val) : undefined)} placeholder={t("incomes.form.church_placeholder")} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="name"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("incomes.form.name")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("incomes.form.name_placeholder")} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Controller
          control={form.control}
          name="categoryId"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="flex flex-col">
              <FieldLabel htmlFor={field.name}>{t("incomes.form.category")}</FieldLabel>
              <IncomeCategoryPopover
                id={field.name}
                value={field.value}
                onChange={field.onChange}
                invalid={fieldState.invalid}
                incomeCategories={incomeCategories}
                categoryOpen={categoryOpen}
                setCategoryOpen={setCategoryOpen}
                comboboxId={comboboxId}
                t={t}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <DateField form={form} name="date" label={t("incomes.form.date")} placeholder={t("incomes.form.date_placeholder")} />
      </div>

      <IncomeFormDonorFields form={form} watchedChurchId={watchedChurchId} t={t} />
      <PriceField form={form} name="amount" label={t("incomes.form.amount")} placeholder="0.00" className="mt-2" />
    </>
  )
}
