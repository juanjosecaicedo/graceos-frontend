import Link from "next/link"
import { UseFormReturn } from "react-hook-form"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import type { ExpenseFormData } from "@/modules/expenses/validations"
import type { ExpenseResource } from "@/modules/expenses/types/expenses"
import type { TFunction } from "@/context/i18n-context"
import { ExpenseFormDialog } from "./expense-form-dialog"

interface ExpensesToolbarProps {
  isDialogOpen: boolean
  setIsDialogOpen: (open: boolean) => void
  form: UseFormReturn<ExpenseFormData>
  onSubmit: (data: ExpenseFormData) => Promise<void>
  selectedExpense: ExpenseResource | null
  onReset: () => void
  expenseCategories: { id: number; name: string }[]
  t: TFunction
}

export function ExpensesToolbar({
  isDialogOpen,
  setIsDialogOpen,
  form,
  onSubmit,
  selectedExpense,
  onReset,
  expenseCategories,
  t,
}: ExpensesToolbarProps) {
  return (
    <PermissionGuard permissions={["create_expenses"]}>
      <Button variant="link" asChild>
        <Link href="/finances/expense-categories">{t("expenses.table.categories_link")}</Link>
      </Button>
      <ExpenseFormDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        form={form}
        onSubmit={onSubmit}
        selectedExpense={selectedExpense}
        onReset={onReset}
        expenseCategories={expenseCategories}
      />
    </PermissionGuard>
  )
}

