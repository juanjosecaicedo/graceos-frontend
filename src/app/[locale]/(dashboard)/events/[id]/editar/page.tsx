'use client'

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { EventForm } from "@/modules/events/components/EventForm"
import { eventsApi } from "@/modules/events/api-client/events"
import { EventResource } from "@/modules/events/types"
import { useTranslation } from "@/context/i18n-context"
import { toast } from "sonner"

function EditEventContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { t } = useTranslation()

  const [eventData, setEventData] = useState<EventResource | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true)
        const result = await eventsApi.get(id) as unknown as { data: EventResource }
        setEventData(result.data)
      } catch {
        toast.error(t("events.messages.load_error"), { position: 'top-right' })
        router.push('/events')
      } finally {
        setLoading(false)
      }
    }
    fetchEvent()
  }, [id, router, t])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72 mt-1" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </CardContent>
      </Card>
    )
  }

  if (!eventData) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("events.form.edit")}</CardTitle>
        <CardDescription>{t("events.form.edit_desc")}</CardDescription>
      </CardHeader>
      <CardContent>
        <EventForm mode="edit" id={eventData.id} initial_data={eventData.attributes} />
      </CardContent>
    </Card>
  )
}

export default function EditEventPage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.EVENTS.EDIT}
      title={t("events.form.edit")}
      description={t("events.form.edit_desc")}
      backUrl="/events"
      breadcrumbs={[
        { label: t("events.page.breadcrumbs"), href: "/events" },
        { label: t("events.form.edit") },
      ]}
    >
      <EditEventContent params={params} />
    </LayoutPage>
  )
}
