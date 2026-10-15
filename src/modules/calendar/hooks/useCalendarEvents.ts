"use client"

import { useCallback, useMemo, useState } from "react"
import { format } from "date-fns"

import { usePermissions } from "@/components/auth/permission-guard"
import type {
  CalendarEvent,
  EventCalendarDateRange,
  EventCalendarRangeInfo,
} from "@/components/reui/event-calendar/event-calendar-types"
import { useAppointments } from "@/modules/appointments/hooks/useAppointmentsQueries"
import { useEvents } from "@/modules/events/hooks/useEvents"
import { useServices } from "@/modules/services/hooks/useServicesQueries"
import {
  mapAppointmentToCalendarEvent,
  mapEventToCalendarEvent,
  mapServiceToCalendarEvent,
} from "@/modules/calendar/lib/mappers"
import type { CalendarEventData } from "@/modules/calendar/types"
import { PERMISSIONS } from "@/lib/permissions"

const SQL_DATETIME_FORMAT = "yyyy-MM-dd HH:mm:ss"

/**
 * Merges events + appointments (range-scoped, refetched on every calendar
 * navigation) with services (church-scoped only, fetched once and expanded
 * client-side via recurrence) into the CalendarEvent[] the reui calendar
 * consumes. Each source is skipped entirely when the user lacks its view
 * permission, so a partial-access user still gets a working calendar.
 *
 * @param churchId Optional narrowing filter (from the calendar's church
 *   combobox); omitted, the backend scopes results to the user's own
 *   accessible churches, same as the events/appointments listing pages.
 */
export function useCalendarEvents(churchId?: number) {
  const { hasPermission } = usePermissions()
  const [range, setRange] = useState<EventCalendarDateRange | null>(null)

  const canViewEvents = hasPermission(PERMISSIONS.EVENTS.VIEW)
  const canViewServices = hasPermission(PERMISSIONS.SERVICES.VIEW)
  const canViewAppointments = hasPermission(PERMISSIONS.APPOINTMENTS.VIEW)

  const rangeParams = useMemo(
    () =>
      range
        ? {
          start_date: format(range.start, SQL_DATETIME_FORMAT),
          end_date: format(range.end, SQL_DATETIME_FORMAT),
        }
        : null,
    [range]
  )

  const eventsQuery = useEvents(
    { ...rangeParams, church_id: churchId, per_page: 500 },
    { enabled: canViewEvents && !!rangeParams }
  )
  const appointmentsQuery = useAppointments(
    { ...rangeParams, church_id: churchId, perPage: 500 },
    { enabled: canViewAppointments && !!rangeParams }
  )
  const servicesQuery = useServices(
    { church_id: churchId, perPage: 100 },
    { enabled: canViewServices }
  )

  const events = useMemo<CalendarEvent<CalendarEventData>[]>(() => {
    const mapped: CalendarEvent<CalendarEventData>[] = []
    eventsQuery.data?.data.forEach((resource) =>
      mapped.push(mapEventToCalendarEvent(resource))
    )
    servicesQuery.data?.data.forEach((resource) =>
      mapped.push(mapServiceToCalendarEvent(resource))
    )
    appointmentsQuery.data?.data.forEach((resource) =>
      mapped.push(mapAppointmentToCalendarEvent(resource))
    )
    return mapped
  }, [eventsQuery.data, servicesQuery.data, appointmentsQuery.data])

  // Fires on every navigation/view change; visibleRange (not just the
  // logical period) so leading/trailing days shown in month view stay filled.
  const onRangeChange = useCallback((info: EventCalendarRangeInfo) => {
    setRange((prev) =>
      prev &&
        prev.start.getTime() === info.range.start.getTime() &&
        prev.end.getTime() === info.range.end.getTime()
        ? prev
        : info.range
    )
  }, [])

  return {
    events,
    onRangeChange,
    isLoading: eventsQuery.isLoading || appointmentsQuery.isLoading || servicesQuery.isLoading,
    isFetching: eventsQuery.isFetching || appointmentsQuery.isFetching || servicesQuery.isFetching,
  }
}
