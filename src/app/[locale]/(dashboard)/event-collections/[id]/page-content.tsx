"use client"

import { use } from "react"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"
import { LayoutPage } from "../../layoutPage"
import { EventCollectionDetails } from "@/modules/event-collections/components"

export default function EventCollectionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { t } = useTranslation()
  const { id } = use(params)

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENT_COLLECTIONS.VIEW}
      breadcrumbs={[
        {
          label: t("eventCollections.page.breadcrumbs"),
          href: "/event-collections",
        },
        { label: t("eventCollections.page.detail_breadcrumb") },
      ]}
    >
      <EventCollectionDetails id={parseInt(id)} />
    </LayoutPage>
  )
}
