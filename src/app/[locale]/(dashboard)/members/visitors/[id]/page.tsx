'use client'

import { use } from "react"
import { useTranslation } from "@/context/i18n-context"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import VisitorDetailContent from "@/modules/members/components/visitor-detail-content"

interface Props {
  params: Promise<{ id: string }>
}

export default function VisitorDetailPage({ params }: Props) {
  const { id } = use(params)
  const { t } = useTranslation()

  return (
    <LayoutPage
      breadcrumbs={[
        { href: '/members/visitors', label: t('members.visitors.title') },
        { label: t('members.visitors.follow_ups.breadcrumb') },
      ]}
      permission_view={'view_members'}
      title={t("members.visitors.follow_ups.page_title")}
      description={t("members.visitors.follow_ups.page_description")}
      backUrl="/members/visitors"
    >
      <VisitorDetailContent memberId={id} />
    </LayoutPage>
  )
}
