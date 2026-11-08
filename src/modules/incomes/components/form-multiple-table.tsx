import { FieldArrayWithId, UseFormReturn } from "react-hook-form"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { IncomeMultipleFormData } from "@/modules/incomes/validations"
import type { TFunction } from "@/context/i18n-context"
import { FormMultipleRow } from "./form-multiple-row"

interface FormMultipleTableProps {
  form: UseFormReturn<IncomeMultipleFormData>
  fields: FieldArrayWithId<IncomeMultipleFormData, "incomes", "id">[]
  append: (val: IncomeMultipleFormData["incomes"][number]) => void
  remove: (index: number) => void
  watchedChurchId?: number
  t: TFunction
}

export function FormMultipleTable({
  form,
  fields,
  append,
  remove,
  watchedChurchId,
  t,
}: FormMultipleTableProps) {
  const rootError = form.formState.errors.incomes?.root?.message || form.formState.errors.incomes?.message

  return (
    <div className="rounded-xl border bg-muted/20 p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-foreground">{t("incomes.form_multiple.section_title")}</h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ donor: "", memberId: undefined, amount: 0, date: new Date() })}
          className="shrink-0"
        >
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("incomes.form_multiple.add_row")}
        </Button>
      </div>

      <div className="overflow-x-auto">
        <Table className="min-w-[720px]">
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[260px] text-sm font-medium">{t("incomes.form_multiple.col_donor_member")}</TableHead>
              <TableHead className="min-w-[160px] text-sm font-medium">{t("incomes.form_multiple.col_amount")}</TableHead>
              <TableHead className="min-w-[170px] text-sm font-medium">{t("incomes.form_multiple.col_date")}</TableHead>
              <TableHead className="w-[50px] text-sm font-medium"><span className="sr-only">{t("incomes.table.actions")}</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((fieldItem, index) => (
              <FormMultipleRow
                key={fieldItem.id}
                form={form}
                index={index}
                watchedChurchId={watchedChurchId}
                remove={remove}
                canRemove={fields.length > 1}
                t={t}
              />
            ))}
          </TableBody>
        </Table>
        {rootError && <p role="alert" aria-live="polite" className="mt-2 text-sm text-destructive">{rootError}</p>}
        <div role="note" className="mt-3 rounded-md border border-amber-500/20 bg-amber-500/10 p-2 text-sm text-amber-900 dark:text-amber-300">
          {t("incomes.form_multiple.donor_or_member_hint")}
        </div>
      </div>
    </div>
  )
}

