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
  const attr = eventResource?.attributes || (eventResource as any)?.data?.attributes
  const eventTitle = attr?.title || t("events.details.title") || "Detalles del Evento"

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENTS.VIEW}
      title={eventTitle}
      description={t("events.details.description") || "Información general, metadatos e inscripciones del evento."}
      backUrl="/events"
      breadcrumbs={[
        { label: t("events.page.breadcrumbs") || "Eventos", href: "/events" },
        { label: eventTitle },
      ]}
    >
      <EventDetailsContent id={id} />
    </LayoutPage>
  )
}
