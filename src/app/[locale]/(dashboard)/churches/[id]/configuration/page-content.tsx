'use client'

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { useTranslation } from "@/context/i18n-context"
import { useChurch } from "@/modules/churches/hooks/useChurchesQueries"
import { ChurchConfigForm } from "@/modules/churches/components/ChurchConfigForm"

interface Props {
  params: Promise<{ id: string }>
}

export default function ChurchConfigPage({ params }: Props) {
  const { id } = use(params)
  const { t } = useTranslation()
  const { data: churchData } = useChurch(id)
  const churchName = churchData?.data?.attributes.name

  return (
    <LayoutPage
      permission_view={PERMISSIONS.CHURCHES.EDIT}
      title={t("churches.config.title")}
      description={churchName ?? t("churches.config.description")}
      backUrl={`/churches/${id}`}
      breadcrumbs={[
        { label: t("churches.page.breadcrumbs"), href: "/churches" },
        { label: churchName ?? t("churches.detail.breadcrumb"), href: `/churches/${id}` },
        { label: t("churches.config.breadcrumb") },
      ]}
    >
      <ChurchConfigForm churchId={id} />
    </LayoutPage>
  )
}
