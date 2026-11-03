'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { EventRegistrationsContent } from "@/modules/events/components/event-registrations-content"
import { useTranslation } from "@/context/i18n-context"

export default function RegistrationsPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENTS.VIEW}
      title={t("events.registrations.title") || "Gestión de Inscripciones"}
      description={t("events.registrations.description") || "Administra las inscripciones, asistencia y estado de pago de los participantes."}
      backUrl="/events"
      breadcrumbs={[
        { label: t("events.page.breadcrumbs") || "Eventos", href: "/events" },
        { label: t("events.registrations.title") || "Inscripciones" },
      ]}
    >
      <EventRegistrationsContent />
    </LayoutPage>
  )
}
