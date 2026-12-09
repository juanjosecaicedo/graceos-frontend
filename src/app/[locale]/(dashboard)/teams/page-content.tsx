"use client"

import Link from "next/link"
import { Plus } from "lucide-react"
import { LayoutPage } from "../layoutPage"
import TeamsContent from "@/modules/teams/components/teams-content"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import { PERMISSIONS } from "@/lib/permissions"
import { useTranslation } from "@/context/i18n-context"

export default function TeamsPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      title={t("teams.page.title")}
      description={t("teams.page.description")}
      permission_view={PERMISSIONS.TEAMS.VIEW}
      breadcrumbs={[{ label: t("teams.page.breadcrumbs"), href: "/teams" }]}
      docsUrl="/docs/equipos-voluntariado"
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.TEAMS.CREATE]}>
          <Button asChild>
            <Link href="/teams/create">
              <Plus data-icon="inline-start" />
              {t("teams.table.new_team")}
            </Link>
          </Button>
        </PermissionGuard>
      }
    >
      <TeamsContent />
    </LayoutPage>
  )
}
