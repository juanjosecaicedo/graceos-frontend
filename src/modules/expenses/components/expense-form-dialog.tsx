"use client"

import { useId, useState } from "react"
import { Plus } from "lucide-react"
import { UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useTranslation } from "@/context/i18n-context"
import { ExpenseFormData } from "@/modules/expenses/validations"
import { ExpenseResource } from "@/modules/expenses/types/expenses"
import { ExpenseFormFields } from "./expense-form-fields"

interface ExpenseFormDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  form: UseFormReturn<ExpenseFormData>
  onSubmit: (data: ExpenseFormData) => Promise<void>
  selectedExpense: ExpenseResource | null
  onReset: () => void
  expenseCategories: { id: number; name: string }[]
}

export function ExpenseFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedExpense,
  onReset,
  expenseCategories,
}: ExpenseFormDialogProps) {
  const { t } = useTranslation()
  const comboboxId = useId()
  const [categoryOpen, setCategoryOpen] = useState(false)

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" />
          {t("expenses.form.new_expense")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedExpense ? t("expenses.form.edit_title") : t("expenses.form.create_title")}
          </DialogTitle>
          <DialogDescription>
            {selectedExpense ? t("expenses.form.edit_description") : t("expenses.form.create_description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <ExpenseFormFields
            form={form}
            expenseCategories={expenseCategories}
            categoryOpen={categoryOpen}
            setCategoryOpen={setCategoryOpen}
            comboboxId={comboboxId}
            t={t}
          />

          <DialogFooter className="mt-5">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("expenses.form.cancel")}
            </Button>
            <Button type="submit" className="ml-2" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting
                ? t("expenses.form.saving")
                : selectedExpense
                  ? t("expenses.form.submit_update")
                  : t("expenses.form.submit_create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
