'use client'

import { Suspense } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChurchForm } from "@/modules/churches/components/ChurchForm"
import { useTranslation } from "@/context/i18n-context"

function CreateChurchContent() {
  const { t } = useTranslation()

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("churches.form.create")}</CardTitle>
        <CardDescription>{t("churches.form.create_desc")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense>
          <ChurchForm mode="create" />
        </Suspense>
      </CardContent>
    </Card>
  )
}

export default function CreateChurchPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.CHURCHES.CREATE}
      title={t("churches.form.btn_new")}
      description={t("churches.form.create_desc")}
      backUrl="/churches"
      breadcrumbs={[
        { label: t("churches.page.breadcrumbs"), href: "/churches" },
        { label: t("churches.form.btn_new") },
      ]}
    >
      <CreateChurchContent />
    </LayoutPage>
  )
}
