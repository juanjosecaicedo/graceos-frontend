'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PastorsContent } from "@/modules/pastors/components/pastors-content"
import { useTranslation } from "@/context/i18n-context"

export default function PastoresPage() {
  const { t } = useTranslation()
  return (
    <LayoutPage
      breadcrumbs={[{ label: t("pastors.title") }]}
      permission_view="view_pastors"
      title={t("pastors.title")}
      description={t("pastors.description")}
    >
      <PastorsContent />
    </LayoutPage>
  )
}
