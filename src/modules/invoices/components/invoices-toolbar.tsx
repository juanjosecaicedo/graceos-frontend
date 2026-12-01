"use client"

import Link from "next/link"
import { ScaleIcon, Plus } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import type { TFunction } from "@/context/i18n-context"

export function InvoicesToolbar({ t }: { t: TFunction }) {
  return (
    <PermissionGuard permissions={["create_invoices"]}>
      <Button variant="outline" asChild>
        <Link href="/finances/invoices/rules">
          <ScaleIcon className="mr-2 h-4 w-4" />
          {t("invoices.table.billing_rules")}
        </Link>
      </Button>
      <Button asChild>
        <Link href="/finances/invoices/create">
          <Plus className="mr-2 h-4 w-4" />
          {t("invoices.table.new_invoice")}
        </Link>
      </Button>
    </PermissionGuard>
  )
}

