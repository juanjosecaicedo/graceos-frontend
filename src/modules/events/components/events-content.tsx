'use client'

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, QrCode, Users } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { EventResource, EventFilters } from "@/modules/events/types"
import { useEvents, useEventsStatistics } from "@/modules/events/hooks/useEvents"
import Statistics from "@/modules/events/components/statistics"
import { DataTable } from "@/components/data-table"
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations"
import { getEventColumns } from "./event-columns"
import { handleGenericFilterChange } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"

export default function EventsContent() {
  const router = useRouter()
  const { t } = useTranslation()

  const [filters, setFilters] = useState<EventFilters>({
    search: '',
    page: 1,
    per_page: 10,
  })
  const { data: eventsData, isLoading: eventsLoading } = useEvents(filters)
  const { data: evetStatisticsData, isLoading: statisticsLoading } = useEventsStatistics()

  const { deleteEvent } = useEventsMutations()


  const handleEdit = (event: EventResource) => {
    router.push(`/events/${event.id}/editar`)
  }

  const handleDelete = async (eventId: number | string) => {
    await deleteEvent.mutateAsync(eventId as string)
  }

  const events = useMemo(() => eventsData?.data || [], [eventsData])
  const pagination = useMemo(() => ({
    page: eventsData?.meta?.current_page || 1,
    pageSize: eventsData?.meta?.per_page || 10,
    total: eventsData?.meta?.total || 0,
  }), [eventsData])

  const isLoading = eventsLoading || statisticsLoading

  const columns = useMemo(() => getEventColumns(t), [t])

  return (
    <div className="space-y-6">

      <Statistics statistics={evetStatisticsData?.data} />

      <div className="">
        <Card className="md:col-span-2">
          <CardHeader className="flex-row justify-between">
            <div className="flex flex-col space-y-1.5">
              <CardTitle>{t("events.page.title")}</CardTitle>
              <CardDescription>{t("events.page.description")}</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <DataTable
                columns={columns}
                data={events}
                loading={isLoading}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onRowClick={(event: EventResource) => router.push(`/events/${event.id}`)}
                pagination={{
                  page: pagination.page,
                  pageSize: pagination.pageSize,
                  total: pagination.total,
                  onPageChange: (page) => handleGenericFilterChange('page', page, setFilters),
                  onPageSizeChange: (pageSize) => handleGenericFilterChange('per_page', pageSize, setFilters),
                }}
                onChangeChurch={(value) => handleGenericFilterChange('church_id', value, setFilters)}
                onSearchChange={(value) => handleGenericFilterChange('search', value, setFilters)}
                showConfirmOnDelete={true}
                deleteConfirmTitle={t("events.delete_dialog_title")}
                deleteConfirmDescription={t("events.delete_dialog_desc")}
                deleteConfirmButtonText={t("events.delete_dialog_confirm")}
                timestamps
                toolbar={
                  <div className="flex items-center gap-2">
                    <Button asChild variant="outline" className="gap-2 border-indigo-500/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/10">
                      <Link href="/events/check-in">
                        <QrCode className="h-4 w-4" />
                        <span>Escáner QR</span>
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="gap-2">
                      <Link href="/events/registrations">
                        <Users className="h-4 w-4" />
                        <span>Inscripciones</span>
                      </Link>
                    </Button>
                    <PermissionGuard permissions={[PERMISSIONS.EVENTS.CREATE]}>
                      <Button asChild>
                        <Link href="/events/crear">
                          <Plus className="mr-2 h-4 w-4" />
                          {t("events.form.btn_new")}
                        </Link>
                      </Button>
                    </PermissionGuard>
                  </div>
                }
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
