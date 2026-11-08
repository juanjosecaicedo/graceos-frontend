import Link from "next/link"
import { Plus } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import type { TFunction } from "@/context/i18n-context"

interface DonationCategoryToolbarProps {
  onNew: () => void
  t: TFunction
}

export function DonationCategoryToolbar({ onNew, t }: DonationCategoryToolbarProps) {
  return (
    <PermissionGuard permissions={["create_donation_categories"]}>
      <Button variant="link" asChild>
        <Link href="/finances/donations">{t("donation_categories.back_to_donations")}</Link>
      </Button>
      <Button onClick={onNew}>
        <Plus className="mr-2 h-4 w-4" />
        {t("donation_categories.new_category")}
      </Button>
    </PermissionGuard>
  )
}

