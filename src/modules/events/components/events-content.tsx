'use client'

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { usePermissions } from "@/components/auth/permission-guard"
import { EventResource, EventFilters } from "@/modules/events/types"
import { useEvents, useEventsStatistics } from "@/modules/events/hooks/useEvents"
import Schedule from "@/modules/events/components/schedule"
import Statistics from "@/modules/events/components/statistics"
import { DataTable } from "@/components/data-table"
import { addHours, format, parseISO, setHours, setMinutes } from "date-fns"
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations"
import { useSettings } from "@/context/settings-context"
import { getEventColumns } from "./event-columns"
import { handleGenericFilterChange } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"

interface ClickData {
  dateTime: string;
  view: string;
  clickType: 'date' | 'dateTime' | 'agendaDate';
}

export default function EventsContent() {
  const router = useRouter()
  const { toast } = useToast()
  const { hasPermission } = usePermissions()
  const canCreate = hasPermission('create_events')
  const { settings } = useSettings()
  const { t } = useTranslation()

  const [filters, setFilters] = useState<EventFilters>({
    search: '',
    page: 1,
    per_page: 10,
  })
  const { data: eventsData, isLoading: eventsLoading } = useEvents(filters)
  const { data: evetStatisticsData, isLoading: statisticsLoading } = useEventsStatistics()

  const { updateEvent, deleteEvent } = useEventsMutations()

  const handleCalendarClick = (clickData: ClickData) => {
    if (!canCreate) {
      toast({
        title: "Error",
        description: t("events.messages.create_error"),
        variant: "destructive",
      });
      return;
    }
    let startDate: Date;
    let endDate: Date;

    try {
      if (clickData.clickType === 'dateTime') {
        const cleanDateString = clickData.dateTime.replace(/\[.*\]$/, '');
        startDate = parseISO(cleanDateString);
        endDate = addHours(startDate, 1);
      } else {
        const baseDate = parseISO(clickData.dateTime);
        startDate = setHours(setMinutes(baseDate, 0), 9);
        endDate = setHours(setMinutes(baseDate, 0), 10);
      }
    } catch {
      startDate = new Date();
      endDate = addHours(startDate, 1);
    }

    const start_date = format(startDate, "yyyy-MM-dd'T'HH:mm")
    const end_date = format(endDate, "yyyy-MM-dd'T'HH:mm")

    router.push(`/events/crear?start_date=${encodeURIComponent(start_date)}&end_date=${encodeURIComponent(end_date)}`)

    toast({
      title: t("events.form.btn_new"),
      description: `${t("events.form.start_label")}: ${format(startDate, "dd/MM/yyyy HH:mm")}`,
    });
  }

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
      <div className="flex justify-end">
        {canCreate && (
          <Button asChild>
            <Link href="/events/crear">
              <Plus className="mr-2 h-4 w-4" />
              {t("events.form.btn_new")}
            </Link>
          </Button>
        )}
      </div>

      <Statistics statistics={evetStatisticsData?.data} />

      <Schedule
        events={events}
        settings={settings}
        updateEventMutation={updateEvent}
        onDateTimeClick={handleCalendarClick}
      />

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
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
