"use client"

import { useId, useState } from "react"
import { Plus } from "lucide-react"
import { UseFormReturn, useWatch } from "react-hook-form"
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
import { IncomeFormData } from "@/modules/incomes/validations"
import { IncomeResource } from "@/modules/incomes/types/incomes"
import { IncomeFormFields } from "./income-form-fields"

interface IncomeFormDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  form: UseFormReturn<IncomeFormData>
  onSubmit: (data: IncomeFormData) => Promise<void>
  selectedIncome: IncomeResource | null
  onReset: () => void
  incomeCategories: { id: number; name: string }[]
}

export function IncomeFormDialog({
  isOpen,
  onOpenChange,
  form,
  onSubmit,
  selectedIncome,
  onReset,
  incomeCategories,
}: IncomeFormDialogProps) {
  const { t } = useTranslation()
  const comboboxId = useId()
  const [categoryOpen, setCategoryOpen] = useState(false)
  const watchedChurchId = useWatch({ control: form.control, name: "churchId" })

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button onClick={onReset}>
          <Plus className="mr-2 h-4 w-4" aria-hidden="true" />
          {t("incomes.form.new_income")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedIncome ? t("incomes.form.edit_title") : t("incomes.form.create_title")}
          </DialogTitle>
          <DialogDescription>
            {selectedIncome ? t("incomes.form.edit_description") : t("incomes.form.create_description")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <IncomeFormFields
            form={form}
            incomeCategories={incomeCategories}
            categoryOpen={categoryOpen}
            setCategoryOpen={setCategoryOpen}
            comboboxId={comboboxId}
            watchedChurchId={watchedChurchId}
            t={t}
          />

          <DialogFooter className="mt-5">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("incomes.form.cancel")}
            </Button>
            <Button type="submit" className="ml-2" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting
                ? t("incomes.form.saving")
                : selectedIncome
                  ? t("incomes.form.submit_update")
                  : t("incomes.form.submit_create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
