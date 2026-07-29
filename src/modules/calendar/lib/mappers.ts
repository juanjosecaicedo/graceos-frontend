import { addHours, addMinutes, setHours, setMinutes, setSeconds } from "date-fns"

import type { CalendarEvent } from "@/components/reui/event-calendar/event-calendar-types"
import { COLORS } from "@/lib/utils"
import type { AppointmentResource, AppointmentStatus } from "@/modules/appointments/types"
import type { EventResource } from "@/modules/events/types"
import type { ServiceResource } from "@/modules/services/types"
import { SERVICE_DAY_TO_WEEKDAY, type CalendarEventData } from "@/modules/calendar/types"

const APPOINTMENT_STATUS_COLOR: Record<AppointmentStatus, string> = {
  pending: COLORS[2].value, // amber
  confirmed: COLORS[5].value, // blue
  completed: COLORS[3].value, // green
  cancelled: COLORS[8].value, // gray
  rejected: COLORS[0].value, // red
  absent: COLORS[1].value, // orange
}

/** Stable color per free-text key (event category, service name) so the same
 *  value always lands on the same swatch without a hardcoded catalog. */
function hashColor(key: string): string {
  let hash = 0
  for (let i = 0; i < key.length; i++) {
    hash = (hash << 5) - hash + key.charCodeAt(i)
    hash |= 0
  }
  return COLORS[Math.abs(hash) % COLORS.length].value
}

/** Laravel sends naive "yyyy-MM-dd HH:mm:ss" datetimes (no UTC conversion,
 *  see EventForm's toSqlDateTime) - parse as local wall time to match. */
function parseSqlDateTime(value: string): Date {
  return new Date(value.replace(" ", "T"))
}

function applyTime(date: Date, time: string): Date {
  const [hours, minutes, seconds] = time.split(":").map(Number)
  return setSeconds(setMinutes(setHours(date, hours), minutes), seconds || 0)
}

export function mapEventToCalendarEvent(
  resource: EventResource
): CalendarEvent<CalendarEventData> {
  const { attributes } = resource
  const start = parseSqlDateTime(attributes.start_date)
  const end = attributes.end_date ? parseSqlDateTime(attributes.end_date) : start
  return {
    id: `event-${resource.id}`,
    title: attributes.title,
    start,
    end: end > start ? end : addHours(start, 1),
    color: hashColor(attributes.category ?? attributes.title),
    data: { source: "event", event: resource },
  }
}

/**
 * One CalendarEvent per service, expanded weekly via `recurrence` - the
 * calendar's own recurrence engine walks byWeekday independently of what day
 * `start` falls on, so any anchor date works as long as the time-of-day is
 * right. No date-range fetch needed: services are cached per church.
 */
export function mapServiceToCalendarEvent(
  resource: ServiceResource
): CalendarEvent<CalendarEventData> {
  const { attributes } = resource
  const anchor = new Date()
  const start = applyTime(anchor, attributes.start_time)
  const end = attributes.end_time ? applyTime(anchor, attributes.end_time) : addHours(start, 1)
  return {
    id: `service-${resource.id}`,
    title: attributes.name,
    start,
    end: end > start ? end : addHours(start, 1),
    recurrence: {
      freq: "weekly",
      byWeekday: [SERVICE_DAY_TO_WEEKDAY[attributes.day]],
    },
    color: hashColor(attributes.name),
    // recurring template, not a single occurrence - reschedule from /services
    readOnly: true,
    data: { source: "service", service: resource },
  }
}

export function mapAppointmentToCalendarEvent(
  resource: AppointmentResource
): CalendarEvent<CalendarEventData> {
  const { attributes } = resource
  const start = parseSqlDateTime(attributes.scheduled_at)
  const member = attributes.member?.data
  const title = member ? `${member.first_name} ${member.last_name}` : attributes.type_label
  const categoryColor = attributes.category?.data?.attributes.color
  return {
    id: `appointment-${resource.id}`,
    title,
    start,
    // appointments carry no explicit duration; 30 min gives a readable block
    end: addMinutes(start, 30),
    color: categoryColor || APPOINTMENT_STATUS_COLOR[attributes.status],
    // rescheduling a citation needs its own confirmation flow, not a drag
    readOnly: true,
    data: { source: "appointment", appointment: resource },
  }
}
