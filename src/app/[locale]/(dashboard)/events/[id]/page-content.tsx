'use client'

import { use } from "react"
import { LayoutPage } from "../../layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { EventDetailsContent } from "@/modules/events/components/event-details-content"
import { useTranslation } from "@/context/i18n-context"
import { useEvent } from "@/modules/events/hooks/useEvents"

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { t } = useTranslation()
  const { data: eventResource } = useEvent(id)
  const attr = eventResource?.attributes
  const eventTitle = attr?.title || t("events.details.title")

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENTS.VIEW}
      title={eventTitle}
      description={t("events.details.description")}
      backUrl="/events"
      breadcrumbs={[
        { label: t("events.page.breadcrumbs"), href: "/events" },
        { label: eventTitle },
      ]}
    >
      <EventDetailsContent id={id} />
    </LayoutPage>
  )
}
