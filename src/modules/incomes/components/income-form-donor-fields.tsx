import { Controller, UseFormReturn } from "react-hook-form"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import MemberComboboxField from "@/components/member-field"
import type { IncomeFormData } from "@/modules/incomes/validations"
import type { TFunction } from "@/context/i18n-context"

interface IncomeFormDonorFieldsProps {
  form: UseFormReturn<IncomeFormData>
  watchedChurchId?: number
  t: TFunction
}

export function IncomeFormDonorFields({ form, watchedChurchId, t }: IncomeFormDonorFieldsProps) {
  return (
    <div className="mt-3 rounded-md border border-border p-3">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Controller
          control={form.control}
          name="donor"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("incomes.form.donor")}</FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("incomes.form.donor_placeholder")} {...field} />
              {fieldState.invalid && <FieldError aria-live="polite" errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="memberId"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("incomes.form.member")}</FieldLabel>
              <MemberComboboxField field={field} type="formField" placeholder={t("incomes.form.member_placeholder")} filterChurchId={watchedChurchId} />
              {fieldState.invalid && <FieldError aria-live="polite" errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
      <div role="note" className="mt-3 rounded-md border border-amber-500/20 bg-amber-500/10 p-2 text-sm text-amber-900 dark:text-amber-300">
        {t("incomes.form.donor_or_member_hint")}
      </div>
    </div>
  )
}

