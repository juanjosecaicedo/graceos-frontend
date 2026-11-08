import Link from "next/link"
import { Plus } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import type { TFunction } from "@/context/i18n-context"

interface IncomeCategoryToolbarProps {
  onNew: () => void
  t: TFunction
}

export function IncomeCategoryToolbar({ onNew, t }: IncomeCategoryToolbarProps) {
  return (
    <PermissionGuard permissions={["create_income_categories"]}>
      <Button variant="link" asChild>
        <Link href="/finances/incomes">{t("income_categories.back_to_incomes")}</Link>
      </Button>
      <Button onClick={onNew}>
        <Plus className="mr-2 h-4 w-4" />
        {t("income_categories.new_category")}
      </Button>
    </PermissionGuard>
  )
}

