"use client"

import { LayoutPage } from "../layoutPage"
import TeamsContent from "@/modules/teams/components/teams-content"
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
    >
      <TeamsContent />
    </LayoutPage>
  )
}
