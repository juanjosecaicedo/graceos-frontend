"use client"

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { AbsencesContent } from "@/modules/absences/components/absences-content"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import Link from "next/link"

export default function AbsencesPage() {
  const { t } = useTranslation()
  return (
    <LayoutPage
      breadcrumbs={[{ label: t("absences.title") }]}
      permission_view={PERMISSIONS.ABSENCES.VIEW}
      title={t("absences.title")}
      description={t("absences.description")}
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.ABSENCES.CREATE]}>
          <Button asChild className="gap-1.5 font-semibold text-xs h-9">
            <Link href="/absences/create">
              <Plus className="size-4" />
              {t("absences.actions.request_absence")}
            </Link>
          </Button>
        </PermissionGuard>
      }
    >
      <AbsencesContent />
    </LayoutPage>
  )
}
