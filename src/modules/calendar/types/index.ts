import type { EventCalendarWeekday } from "@/components/reui/event-calendar/event-calendar-types"
import type { AppointmentResource } from "@/modules/appointments/types"
import type { EventResource } from "@/modules/events/types"
import type { ServiceResource } from "@/modules/services/types"

export type CalendarSourceType = "event" | "service" | "appointment"

/** Payload attached to each CalendarEvent.data so click handlers and chip
 *  content can reach the original resource without re-fetching it. */
export interface CalendarEventData {
  source: CalendarSourceType
  event?: EventResource
  service?: ServiceResource
  appointment?: AppointmentResource
}

/**
 * `services.day` (1-7) does NOT follow the "1=Sunday" comment on the Laravel
 * column - the services module's own UI (DAYS_OF_WEEK in @/lib/utils, used by
 * service-form-dialog and service-columns) already ships 1=Monday...7=Sunday.
 * This mirrors that real, already-in-production mapping so services land on
 * the correct weekday in the calendar.
 */
export const SERVICE_DAY_TO_WEEKDAY: Record<number, EventCalendarWeekday> = {
  1: "MO",
  2: "TU",
  3: "WE",
  4: "TH",
  5: "FR",
  6: "SA",
  7: "SU",
}
