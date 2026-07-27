'use client'

import { PERMISSIONS } from "@/lib/permissions"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { useTranslation } from "@/context/i18n-context"
import ChurchesContent from "@/modules/churches/components/churches-content"

export default function ChurchesPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.CHURCHES.VIEW}
      breadcrumbs={[{ label: t("churches.page.breadcrumbs") }]}
      title={t("churches.page.title")}
      description={t("churches.page.description")}
    >
      <ChurchesContent />
    </LayoutPage>
  )
}
