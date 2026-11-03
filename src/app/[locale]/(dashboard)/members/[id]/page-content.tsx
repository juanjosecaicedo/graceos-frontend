'use client'

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { MemberDetailContent } from "@/modules/members/components/member-detail-content"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"

interface Props {
  params: Promise<{ id: string }>
}

export default function MemberDetailPage({ params }: Props) {
  const { id } = use(params)
  const { t } = useTranslation()

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/members", label: t("members.title") },
        { label: t("members.detail.breadcrumb") },
      ]}
      permission_view={PERMISSIONS.MEMBERS.VIEW}
      title={t("members.detail.title")}
      description={t("members.detail.description")}
      backUrl="/members"
    >
      <MemberDetailContent memberId={id} />
    </LayoutPage>
  )
}
