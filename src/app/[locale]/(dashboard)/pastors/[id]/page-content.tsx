'use client'

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PastorDetailContent } from "@/modules/pastors/components/pastor-detail-content"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  params: Promise<{ id: string }>
}

export default function PastorDetailPage({ params }: Props) {
  const { id } = use(params)
  const { t } = useTranslation()

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/pastors", label: t("pastors.title") },
        { label: t("pastors.detail.breadcrumb") },
      ]}
      permission_view="view_pastors"
      title={t("pastors.detail.title")}
      description={t("pastors.detail.description")}
      backUrl="/pastors"
    >
      <PastorDetailContent pastorId={id} />
    </LayoutPage>
  )
}
