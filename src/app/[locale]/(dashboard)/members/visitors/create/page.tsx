'use client'

import { useTranslation } from "@/context/i18n-context"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { VisitorCreateForm } from "@/modules/members/components/visitor-create-form"

export default function CreateVisitorPage() {
  const { t } = useTranslation()
  return (
    <LayoutPage
      breadcrumbs={[
        { href: '/members/visitors', label: t('members.visitors.title') },
        { label: t('members.visitors.create.title') },
      ]}
      permission_view={'create_members'}
      title={t("members.visitors.create.title")}
      description={t("members.visitors.create.description")}
      backUrl="/members/visitors"
    >
      <VisitorCreateForm />
    </LayoutPage>
  )
}
