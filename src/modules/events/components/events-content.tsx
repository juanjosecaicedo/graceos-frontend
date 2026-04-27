'use client'

import { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { eventSchema, type EventFormData } from "@/modules/events/validations"
import { usePermissions } from "@/components/auth/permission-guard"
import { Event, EventFilters, EventCreateData } from "@/modules/events/types"
import { useEvents, useEventsStatistics } from "@/modules/events/hooks/useEvents"
import Schedule from "@/modules/events/components/schedule"
import Statistics from "@/modules/events/components/statistics"
import { DataTable } from "@/components/data-table"
import { addHours, format, parseISO, setHours, setMinutes } from "date-fns"
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations"
import { useSettings } from "@/context/settings-context"
import { getEventColumns } from "./event-columns"
import { EventFormDialog } from "./event-form-dialog"
import { handleGenericFilterChange } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"

interface ClickData {
  dateTime: string;
  view: string;
  clickType: 'date' | 'dateTime' | 'agendaDate';
}

export default function EventsContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<any>(null)
  const { toast } = useToast()
  const { hasPermission } = usePermissions()
  const canCreate = hasPermission('create_events')
  const { settings } = useSettings()
  const { t } = useTranslation()

  const [filters, setFilters] = useState<EventFilters>({
    search: '',
    page: 1,
    perPage: 10,
  })
  const { data: eventsData, isLoading: eventsLoading } = useEvents(filters)
  const { data: evetStatisticsData, isLoading: statisticsLoading } = useEventsStatistics()

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      description: "",
      start: "",
      end: "",
      location: "",
      category: "culto",
      expectedAttendees: 0,
      notificationRecipients: {
        option: "all",
      },
    },
  })

  const { createEvent, updateEvent, deleteEvent } = useEventsMutations()

  const handleCalendarClick = (clickData: ClickData) => {
    if (!canCreate) {
      toast({
        title: "Error",
        description: t("events.messages.create_error"), // We didn't define create_error, but we can reuse or just use basic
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
    } catch (error) {
      console.error('Error parseando fechas:', error);
      startDate = new Date();
      endDate = addHours(startDate, 1);
    }

    const startDateTime = format(startDate, "yyyy-MM-dd'T'HH:mm");
    const endDateTime = format(endDate, "yyyy-MM-dd'T'HH:mm");

    setSelectedEvent(null);
    form.reset({
      title: "",
      description: "",
      start: startDateTime,
      end: endDateTime,
      location: "",
      category: "culto",
      expectedAttendees: 0,
      notificationRecipients: {
        option: "all",
      },
    });

    setIsDialogOpen(true);

    toast({
      title: t("events.form.btn_new"),
      description: `${t("events.form.start_label")}: ${format(startDate, "dd/MM/yyyy HH:mm")}`,
    });
  }

  const onSubmit = async (data: EventFormData) => {
    if (!selectedEvent) {
      await createEvent.mutateAsync(data as EventCreateData)
    } else {
      await updateEvent.mutateAsync({
        id: selectedEvent.id,
        ...data,
      })
    }

    setIsDialogOpen(false)
    setSelectedEvent(null)
    form.reset()
  }

  const handleEdit = (event: Event) => {
    setSelectedEvent(event)
    form.reset({
      title: event.title,
      description: event.description,
      start: format(new Date(event.start), "yyyy-MM-dd'T'HH:mm"),
      end: format(new Date(event.end), "yyyy-MM-dd'T'HH:mm"),
      location: event.location,
      category: event.category,
      expectedAttendees: event.expectedAttendees || 0,
      notificationRecipients: event.notificationRecipients
        ? (typeof event.notificationRecipients === 'string'
          ? JSON.parse(event.notificationRecipients)
          : event.notificationRecipients)
        : { option: "all" },
      churchId: event.churchId || -1,
      fileId: event.fileId,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (eventId: number | string) => {
    await deleteEvent.mutateAsync(eventId as string)
  }

  const handleReset = () => {
    setSelectedEvent(null)
    form.reset()
  }

  const events = useMemo(() => eventsData?.data || [], [eventsData])
  const pagination = useMemo(() => ({
    page: eventsData?.page || 1,
    pageSize: eventsData?.perPage || 10,
    total: eventsData?.total || 0,
  }), [eventsData])

  const isLoading = eventsLoading || statisticsLoading

  const columns = useMemo(() => getEventColumns(t), [t])


  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <EventFormDialog
          isOpen={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          form={form}
          onSubmit={onSubmit}
          selectedEvent={selectedEvent}
          onReset={handleReset}
          canCreate={canCreate}
        />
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
                  onPageSizeChange: (pageSize) => handleGenericFilterChange('perPage', pageSize, setFilters),
                }}
                onChangeChurch={(value) => handleGenericFilterChange('churchId', value, setFilters)}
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