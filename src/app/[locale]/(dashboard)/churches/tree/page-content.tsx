'use client'

import { PERMISSIONS } from "@/lib/permissions"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { useTranslation } from "@/context/i18n-context"
import ChurchTreeContent from "@/modules/churches/components/church-tree-content"

export default function ChurchesTreePage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.CHURCHES.VIEW}
      breadcrumbs={[
        { label: t("churches.page.breadcrumbs"), href: "/churches" },
        { label: t("churches.tree.breadcrumb") },
      ]}
      title={t("churches.tree.title")}
      description={t("churches.tree.description")}
    >
      <ChurchTreeContent />
    </LayoutPage>
  )
}
