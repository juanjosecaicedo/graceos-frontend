import Link from "next/link"
import { Plus } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import type { TFunction } from "@/context/i18n-context"

interface ExpenseCategoryToolbarProps {
  onNew: () => void
  t: TFunction
}

export function ExpenseCategoryToolbar({ onNew, t }: ExpenseCategoryToolbarProps) {
  return (
    <PermissionGuard permissions={["create_expense_categories"]}>
      <Button variant="link" asChild>
        <Link href="/finances/expenses">{t("expense_categories.back_to_expenses")}</Link>
      </Button>
      <Button onClick={onNew}>
        <Plus className="mr-2 h-4 w-4" />
        {t("expense_categories.new_category")}
      </Button>
    </PermissionGuard>
  )
}

