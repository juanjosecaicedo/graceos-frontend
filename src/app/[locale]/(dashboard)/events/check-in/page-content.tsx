'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { EventCheckInScanner } from "@/modules/events/components/event-check-in-scanner"
import { useTranslation } from "@/context/i18n-context"

export default function CheckInPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENT_REGISTRATIONS.CHECKIN}
      title={t("events.checkin.title")}
      description={t("events.checkin.description")}
      backUrl="/events"
      breadcrumbs={[
        { label: t("events.page.breadcrumbs"), href: "/events" },
        { label: t("events.checkin.title") },
      ]}
    >
      <EventCheckInScanner />
    </LayoutPage>
  )
}
