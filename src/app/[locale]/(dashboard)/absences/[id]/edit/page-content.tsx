"use client"

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { AbsenceForm } from "@/modules/absences/components/absence-form"
import { useAbsence } from "@/modules/absences/hooks/useAbsencesQueries"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"

interface Props {
  params: Promise<{ id: string }>
}

function EditContent({ absenceId }: { absenceId: string }) {
  const { t } = useTranslation()
  const { data, isLoading } = useAbsence(absenceId)

  if (isLoading) {
    return (
      <div className="py-8 text-center text-muted-foreground text-sm">
        {t("common.loading")}
      </div>
    )
  }

  if (!data) {
    return (
      <div className="py-8 text-center text-muted-foreground text-sm">
        {t("absences.edit.not_found")}
      </div>
    )
  }

  return <AbsenceForm initialData={data} mode="edit" />
}

export default function EditAbsencePage({ params }: Props) {
  const { id } = use(params)
  const { t } = useTranslation()

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/absences", label: t("absences.title") },
        { label: t("absences.edit.title") },
      ]}
      permission_view={PERMISSIONS.ABSENCES.EDIT}
      title={t("absences.edit.title")}
      description={t("absences.edit.description")}
      backUrl="/absences"
    >
      <EditContent absenceId={id} />
    </LayoutPage>
  )
}
