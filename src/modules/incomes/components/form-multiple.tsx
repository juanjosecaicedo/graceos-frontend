"use client"

import { CopyPlusIcon } from "lucide-react"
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
import { FormMultipleHeaderFields } from "./form-multiple-header-fields"
import { FormMultipleTable } from "./form-multiple-table"
import { useFormMultipleState } from "./useFormMultipleState"

export default function FormMultiple() {
  const { t } = useTranslation()
  const {
    isDialogOpen,
    setIsDialogOpen,
    categoryOpen,
    setCategoryOpen,
    comboboxId,
    form,
    fields,
    append,
    remove,
    watchedChurchId,
    incomeCategories,
    categoriesLoading,
    onSubmit,
    isPending,
  } = useFormMultipleState(t)

  return (
    <div>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">
            <CopyPlusIcon className="mr-2 h-4 w-4" aria-hidden="true" />
            {t("incomes.form_multiple.trigger_button")}
          </Button>
        </DialogTrigger>
        <DialogContent className="w-[min(95vw,1200px)] max-w-[1200px] sm:max-w-[1200px] max-h-[82vh] overflow-hidden p-5 sm:p-6">
          <DialogHeader className="space-y-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight">{t("incomes.form_multiple.title")}</DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">{t("incomes.form_multiple.description")}</DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 overflow-y-auto pr-1">
            <FormMultipleHeaderFields
              form={form}
              incomeCategories={incomeCategories}
              categoriesLoading={categoriesLoading}
              categoryOpen={categoryOpen}
              setCategoryOpen={setCategoryOpen}
              comboboxId={comboboxId}
              t={t}
            />

            <FormMultipleTable
              form={form}
              fields={fields}
              append={append}
              remove={remove}
              watchedChurchId={watchedChurchId}
              t={t}
            />

            <DialogFooter className="flex items-center">
              <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); form.reset() }}>
                {t("incomes.form.cancel")}
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? t("incomes.form.saving") : t("incomes.form_multiple.submit")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
