'use client'

import { MembersContent } from "@/modules/members/components/members-content"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { useTranslation } from "@/context/i18n-context"

export default function MembersPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      breadcrumbs={[
        { label: t('members.title') },
      ]}
      permission_view={'view_members'}
      title={t("members.title")}
      description={t("members.description")}
      docsUrl="/docs/miembros"
    >
      <MembersContent />
    </LayoutPage>
  )
}
