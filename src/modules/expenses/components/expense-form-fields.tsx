import { Controller, UseFormReturn } from "react-hook-form"
import { Input } from "@/components/ui/input"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import DateField from "@/components/form/date-field"
import ChruchComboboxField from "@/components/church-field"
import PriceField from "@/components/form/price-field"
import type { ExpenseFormData } from "@/modules/expenses/validations"
import type { TFunction } from "@/context/i18n-context"
import { ExpenseCategoryPopover } from "./expense-category-popover"

interface ExpenseFormFieldsProps {
  form: UseFormReturn<ExpenseFormData>
  expenseCategories: { id: number; name: string }[]
  categoryOpen: boolean
  setCategoryOpen: (open: boolean) => void
  comboboxId: string
  t: TFunction
}

export function ExpenseFormFields({
  form,
  expenseCategories,
  categoryOpen,
  setCategoryOpen,
  comboboxId,
  t,
}: ExpenseFormFieldsProps) {
  return (
    <>
      <div className="space-y-4">
        <Controller
          control={form.control}
          name="churchId"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("expenses.form.church")}</FieldLabel>
              <ChruchComboboxField
                type="openField"
                id={field.name}
                aria-invalid={fieldState.invalid}
                value={field.value ? Number(field.value) : undefined}
                onChange={(val) => field.onChange(val ? Number(val) : undefined)}
                placeholder={t("expenses.form.church_placeholder")}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="name"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("expenses.form.name")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("expenses.form.name_placeholder")} {...field} />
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
              <FieldLabel htmlFor={field.name}>{t("expenses.form.category")}</FieldLabel>
              <ExpenseCategoryPopover
                id={field.name}
                value={field.value}
                onChange={field.onChange}
                invalid={fieldState.invalid}
                expenseCategories={expenseCategories}
                categoryOpen={categoryOpen}
                setCategoryOpen={setCategoryOpen}
                comboboxId={comboboxId}
                t={t}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <DateField form={form} name="date" label={t("expenses.form.date")} placeholder={t("expenses.form.date_placeholder")} />
      </div>

      <div className="mt-2">
        <PriceField form={form} name="amount" label={t("expenses.form.amount")} placeholder="0.00" />
      </div>
    </>
  )
}

