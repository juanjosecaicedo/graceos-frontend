'use client'

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { EventRegistrationsContent } from "@/modules/events/components/event-registrations-content"
import { useTranslation } from "@/context/i18n-context"

export default function EventRegistrationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENT_REGISTRATIONS.VIEW}
      title={t("events.registrations.event_title")}
      description={t("events.registrations.event_description")}
      backUrl="/events"
      breadcrumbs={[
        { label: t("events.page.breadcrumbs"), href: "/events" },
        { label: t("events.registrations.title") },
      ]}
    >
      <EventRegistrationsContent eventId={id} />
    </LayoutPage>
  )
}
