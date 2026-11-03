'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PastorForm } from "@/modules/pastors/components/pastor-form"
import { useTranslation } from "@/context/i18n-context"

export default function CrearPastorPage() {
  const { t } = useTranslation()
  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/pastors", label: t("pastors.title") },
        { label: t("pastors.create.title") },
      ]}
      permission_view="create_pastors"
      title={t("pastors.create.title")}
      description={t("pastors.create.description")}
      backUrl="/pastors"
    >
      <PastorForm mode="create" />
    </LayoutPage>
  )
}
