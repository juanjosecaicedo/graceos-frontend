import { Controller, UseFormReturn } from "react-hook-form"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { TableCell, TableRow } from "@/components/ui/table"
import DateField from "@/components/form/date-field"
import PriceField from "@/components/form/price-field"
import MemberComboboxField from "@/components/member-field"
import type { IncomeMultipleFormData } from "@/modules/incomes/validations"
import type { TFunction } from "@/context/i18n-context"

interface FormMultipleRowProps {
  form: UseFormReturn<IncomeMultipleFormData>
  index: number
  watchedChurchId?: number
  remove: (index: number) => void
  canRemove: boolean
  t: TFunction
}

export function FormMultipleRow({
  form,
  index,
  watchedChurchId,
  remove,
  canRemove,
  t,
}: FormMultipleRowProps) {
  const errorMsg = form.formState.errors.incomes?.[index]?.donor?.message

  return (
    <TableRow>
      <TableCell>
        <div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
            <div className="min-w-0">
              <Controller
                control={form.control}
                name={`incomes.${index}.donor`}
                render={({ field, fieldState }) => (
                  <Input
                    aria-invalid={fieldState.invalid}
                    aria-label={t("incomes.form.donor_placeholder")}
                    placeholder={t("incomes.form.donor_placeholder")}
                    className="w-full"
                    {...field}
                  />
                )}
              />
            </div>
            <span aria-hidden="true" className="shrink-0 text-center text-xs font-medium text-muted-foreground">
              {t("incomes.form_multiple.or_separator")}
            </span>
            <div className="min-w-0">
              <Controller
                control={form.control}
                name={`incomes.${index}.memberId`}
                render={({ field }) => (
                  <MemberComboboxField
                    field={field}
                    type="formField"
                    placeholder={t("incomes.form.member_placeholder")}
                    filterChurchId={watchedChurchId}
                    className="w-full space-y-0"
                  />
                )}
              />
            </div>
          </div>
          {errorMsg && <p role="alert" aria-live="polite" className="text-sm text-destructive mt-1">{errorMsg}</p>}
        </div>
      </TableCell>
      <TableCell>
        <PriceField form={form} name={`incomes.${index}.amount`} label={t("incomes.form_multiple.col_amount")} placeholder="0.00" className="[&_[data-slot=field-label]]:sr-only" />
      </TableCell>
      <TableCell>
        <DateField form={form} name={`incomes.${index}.date`} label={t("incomes.form_multiple.col_date")} placeholder={t("incomes.form.date_placeholder")} className="[&_[data-slot=field-label]]:sr-only" />
      </TableCell>
      <TableCell>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => remove(index)}
          disabled={!canRemove}
          aria-label={t("incomes.form_multiple.remove_row", { index: index + 1 })}
        >
          <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
        </Button>
      </TableCell>
    </TableRow>
  )
}

