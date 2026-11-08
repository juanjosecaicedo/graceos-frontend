import { Controller, UseFormReturn } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ColorSelectField } from "@/components/form/color-select-field"
import type { expenseCategorySchema } from "@/modules/expenses/validations"
import type { ExpenseCategoryResource } from "@/modules/expense-categories/types"
import type { TFunction } from "@/context/i18n-context"

type FormInput = z.input<typeof expenseCategorySchema>
type FormOutput = z.output<typeof expenseCategorySchema>

interface ExpenseCategoryDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  selectedCategory: ExpenseCategoryResource | null
  form: UseFormReturn<FormInput, unknown, FormOutput>
  onSubmit: (data: FormOutput) => void
  isPending: boolean
  t: TFunction
}

export function ExpenseCategoryDialog({
  isOpen,
  onOpenChange,
  selectedCategory,
  form,
  onSubmit,
  isPending,
  t,
}: ExpenseCategoryDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedCategory ? t("expense_categories.edit_title") : t("expense_categories.create_title")}
          </DialogTitle>
          <DialogDescription>
            {selectedCategory ? t("expense_categories.edit_desc") : t("expense_categories.create_desc")}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-4 mt-2">
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("expense_categories.name_label")}</FieldLabel>
                  <Input id={field.name} placeholder={t("expense_categories.name_placeholder")} aria-invalid={fieldState.invalid} {...field} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <ColorSelectField control={form.control} name="color" label={t("expense_categories.color_label")} />
            <Controller
              control={form.control}
              name="description"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("expense_categories.description_label")}</FieldLabel>
                  <Textarea id={field.name} placeholder={t("expense_categories.description_placeholder")} aria-invalid={fieldState.invalid} {...field} value={field.value ?? ""} />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
          <DialogFooter className="mt-4">
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              {t("expense_categories.cancel")}
            </Button>
            <Button type="submit" className="ml-2" disabled={isPending}>
              {isPending
                ? t("expense_categories.saving")
                : selectedCategory
                  ? t("expense_categories.submit_update")
                  : t("expense_categories.submit_create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
