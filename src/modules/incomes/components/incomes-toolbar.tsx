import Link from "next/link"
import { UseFormReturn } from "react-hook-form"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import { PERMISSIONS } from "@/lib/permissions"
import type { IncomeFormData } from "@/modules/incomes/validations"
import type { IncomeResource } from "@/modules/incomes/types/incomes"
import type { TFunction } from "@/context/i18n-context"
import FormMultiple from "./form-multiple"
import { IncomeFormDialog } from "./income-form-dialog"

interface IncomesToolbarProps {
  isDialogOpen: boolean
  setIsDialogOpen: (open: boolean) => void
  form: UseFormReturn<IncomeFormData>
  onSubmit: (data: IncomeFormData) => Promise<void>
  selectedIncome: IncomeResource | null
  onReset: () => void
  incomeCategories: { id: number; name: string }[]
  t: TFunction
}

export function IncomesToolbar({
  isDialogOpen,
  setIsDialogOpen,
  form,
  onSubmit,
  selectedIncome,
  onReset,
  incomeCategories,
  t,
}: IncomesToolbarProps) {
  return (
    <PermissionGuard permissions={[PERMISSIONS.INCOMES.CREATE]}>
      <Button variant="link" asChild>
        <Link href="/finances/income-categories">{t("incomes.table.categories_link")}</Link>
      </Button>
      <FormMultiple />
      <IncomeFormDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        form={form}
        onSubmit={onSubmit}
        selectedIncome={selectedIncome}
        onReset={onReset}
        incomeCategories={incomeCategories}
      />
    </PermissionGuard>
  )
}

