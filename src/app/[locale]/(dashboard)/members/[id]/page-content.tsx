"use client"

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { MemberProfileContent } from "@/modules/members/components/profile/member-profile-content"
import { useMember } from "@/modules/members/hooks/useMembersQueries"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"

interface Props {
  params: Promise<{ id: string }>
}

export default function MemberDetailPage({ params }: Props) {
  const { id } = use(params)
  const { t } = useTranslation()
  const { data } = useMember(id)

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/members", label: t("members.title") },
        { label: data?.data?.attributes.full_name ?? t("members.detail.breadcrumb") },
      ]}
      permission_view={PERMISSIONS.MEMBERS.VIEW}
      hideHeader
    >
      <MemberProfileContent memberId={id} />
    </LayoutPage>
  )
}
