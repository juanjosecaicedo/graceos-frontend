"use client"

import { useTranslation } from "@/context/i18n-context"
import { LayoutPage } from "../layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import NotificationsContent from "@/modules/notifications/components/notifications-content"

export default function NotificationsPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      title={t("notifications.title")}
      description={t("notifications.description")}
      permission_view={PERMISSIONS.NOTIFICATIONS.VIEW}
      breadcrumbs={[
        { label: t("notifications.title") },
      ]}
    >
      <NotificationsContent />
    </LayoutPage>
  )
}
