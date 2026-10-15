'use client'

import { Suspense } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EventForm } from "@/modules/events/components/EventForm"
import { useTranslation } from "@/context/i18n-context"

function CreateEventContent() {
  const { t } = useTranslation()

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("events.form.create")}</CardTitle>
        <CardDescription>{t("events.form.create_desc")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense>
          <EventForm mode="create" />
        </Suspense>
      </CardContent>
    </Card>
  )
}

export default function CreateEventPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENTS.CREATE}
      title={t("events.form.btn_new")}
      description={t("events.form.create_desc")}
      backUrl="/events"
      breadcrumbs={[
        { label: t("events.page.breadcrumbs"), href: "/events" },
        { label: t("events.form.btn_new") },
      ]}
    >
      <CreateEventContent />
    </LayoutPage>
  )
}
