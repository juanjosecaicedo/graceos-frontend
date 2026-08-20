'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { EventCheckInScanner } from "@/modules/events/components/event-check-in-scanner"
import { useTranslation } from "@/context/i18n-context"

export default function CheckInPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENTS.VIEW}
      title={t("events.checkin.title") || "Escáner & Check-in de Eventos"}
      description={t("events.checkin.description") || "Verifica y confirma la asistencia de los participantes mediante escáner QR o código."}
      backUrl="/events"
      breadcrumbs={[
        { label: t("events.page.breadcrumbs") || "Eventos", href: "/events" },
        { label: t("events.checkin.title") || "Check-in QR" },
      ]}
    >
      <EventCheckInScanner />
    </LayoutPage>
  )
}
