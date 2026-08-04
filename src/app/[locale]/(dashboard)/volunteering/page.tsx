'use client'

import { LayoutPage } from "../layoutPage"
import { VolunteerOpportunitiesContent } from "@/modules/volunteer-opportunities/components/volunteer-opportunities-content"
import { PERMISSIONS } from "@/lib/permissions"
import { useTranslation } from "@/context/i18n-context"

export default function VolunteeringPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      breadcrumbs={[{ label: t("volunteering.title") }]}
      permission_view={PERMISSIONS.VOLUNTEER_OPPORTUNITIES.VIEW}
      title={t("volunteering.title")}
      description={t("volunteering.description")}
    >
      <VolunteerOpportunitiesContent />
    </LayoutPage>
  )
}
