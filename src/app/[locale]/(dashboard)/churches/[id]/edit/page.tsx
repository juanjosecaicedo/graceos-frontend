'use client'

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ChurchForm } from "@/modules/churches/components/ChurchForm"
import { useChurch } from "@/modules/churches/hooks/useChurchesQueries"
import { useTranslation } from "@/context/i18n-context"

function EditChurchContent({ id }: { id: string }) {
  const { t } = useTranslation()
  const { data: churchData, isLoading } = useChurch(id)
  const church = churchData?.data

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72 mt-1" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    )
  }

  if (!church) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("churches.form.edit")}</CardTitle>
        <CardDescription>{t("churches.form.edit_desc")}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChurchForm mode="edit" id={church.id} initial_data={church.attributes} />
      </CardContent>
    </Card>
  )
}

interface Props {
  params: Promise<{ id: string }>
}

export default function EditChurchPage({ params }: Props) {
  const { id } = use(params)
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.CHURCHES.EDIT}
      title={t("churches.form.edit")}
      description={t("churches.form.edit_desc")}
      backUrl="/churches"
      breadcrumbs={[
        { label: t("churches.page.breadcrumbs"), href: "/churches" },
        { label: t("churches.form.edit") },
      ]}
    >
      <EditChurchContent id={id} />
    </LayoutPage>
  )
}
