'use client'

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PastorForm } from "@/modules/pastors/components/pastor-form"
import { usePastor } from "@/modules/pastors/hooks/usePastorsQueries"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  params: Promise<{ id: string }>
}

function EditContent({ pastorId }: { pastorId: string }) {
  const { t } = useTranslation()
  const { data, isLoading } = usePastor(pastorId)

  if (isLoading) {
    return <div className="py-8 text-center text-muted-foreground text-sm">{t("pastors.edit.loading")}</div>
  }

  if (!data) {
    return <div className="py-8 text-center text-muted-foreground text-sm">{t("pastors.edit.not_found")}</div>
  }

  return <PastorForm pastor={data} mode="edit" />
}

export default function EditarPastorPage({ params }: Props) {
  const { id } = use(params)
  const { t } = useTranslation()

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/pastors", label: t("pastors.title") },
        { href: `/pastors/${id}`, label: t("pastors.detail.breadcrumb") },
        { label: t("pastors.edit.title") },
      ]}
      permission_view="edit_pastors"
      title={t("pastors.edit.title")}
      description={t("pastors.edit.description")}
      backUrl={`/pastors/${id}`}
    >
      <EditContent pastorId={id} />
    </LayoutPage>
  )
}
