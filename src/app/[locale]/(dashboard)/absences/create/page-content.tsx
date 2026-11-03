"use client"

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { AbsenceForm } from "@/modules/absences/components/absence-form"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"

export default function CreateAbsencePage() {
  const { t } = useTranslation()
  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/absences", label: t("absences.title") },
        { label: t("absences.create.title") },
      ]}
      permission_view={PERMISSIONS.ABSENCES.CREATE}
      title={t("absences.create.title")}
      description={t("absences.create.description")}
      backUrl="/absences"
    >
      <AbsenceForm mode="create" />
    </LayoutPage>
  )
}
