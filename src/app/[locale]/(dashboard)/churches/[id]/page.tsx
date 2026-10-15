'use client'

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { useTranslation } from "@/context/i18n-context"
import ChurchDetailContent from "@/modules/churches/components/church-detail-content"

interface Props {
  params: Promise<{ id: string }>
}

export default function ChurchDetailPage({ params }: Props) {
  const { id } = use(params)
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.CHURCHES.VIEW}
      breadcrumbs={[
        { href: "/churches", label: t("churches.page.breadcrumbs") },
        { label: t("churches.detail.breadcrumb") },
      ]}
      title={t("churches.detail.title")}
      description={t("churches.detail.description")}
      backUrl="/churches"
    >
      <ChurchDetailContent churchId={id} />
    </LayoutPage>
  )
}
