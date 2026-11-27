import { addHours, addMinutes, setHours, setMilliseconds, setMinutes, setSeconds } from "date-fns";
import type { CalendarEvent } from "@/components/reui/event-calendar/event-calendar-types";
import type { AppointmentResource } from "@/modules/appointments/types";
import type { EventResource } from "@/modules/events/types";
import { normalizeServiceException } from "@/modules/services/api-client/service-exceptions";
import type { ServiceResource } from "@/modules/services/types";
import { SERVICE_DAY_TO_WEEKDAY, type CalendarEventData } from "@/modules/calendar/types";
import { APPOINTMENT_STATUS_COLOR, hashCalendarColor, parseSqlDateTime } from "./calendarColorUtils";

function applyTime(date: Date, time: string): Date {
  const [hours, minutes, seconds] = time.split(":").map(Number);
  return setMilliseconds(setSeconds(setMinutes(setHours(date, hours || 0), minutes || 0), seconds || 0), 0);
}

function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function mapEventToCalendarEvent(resource: EventResource): CalendarEvent<CalendarEventData> {
  const { attributes } = resource;
  const start = parseSqlDateTime(attributes.start_date);
  const end = attributes.end_date ? parseSqlDateTime(attributes.end_date) : start;
  return {
    id: `event-${resource.id}`,
    title: attributes.title,
    start,
    end: end > start ? end : addHours(start, 1),
    color: hashCalendarColor(attributes.category ?? attributes.title),
    data: { source: "event", event: resource },
  };
}

export function mapServiceToCalendarEvent(resource: ServiceResource): CalendarEvent<CalendarEventData> {
  const { attributes } = resource;
  const anchor = new Date(new Date().getFullYear(), 0, 1, 0, 0, 0, 0);
  const start = applyTime(anchor, attributes.start_time);
  const end = attributes.end_time ? applyTime(start, attributes.end_time) : addHours(start, 1);
  const rawExceptions = attributes.upcoming_exceptions ?? attributes.exceptions ?? [];
  const exDates = rawExceptions
    .map(normalizeServiceException)
    .filter((ex) => Boolean(ex.exception_date))
    .map((ex) => applyTime(parseLocalDate(ex.exception_date), attributes.start_time));

  return {
    id: `service-${resource.id}`,
    title: attributes.name,
    start,
    end: end > start ? end : addHours(start, 1),
    recurrence: {
      freq: "weekly",
      byWeekday: [SERVICE_DAY_TO_WEEKDAY[attributes.day]],
      ...(exDates.length > 0 ? { exDates } : {}),
    },
    color: hashCalendarColor(attributes.name),
    readOnly: true,
    data: { source: "service", service: resource },
  };
}

export function mapServiceRescheduledExceptions(
  resource: ServiceResource,
  specialScheduleLabel = "Horario especial",
): CalendarEvent<CalendarEventData>[] {
  const { attributes } = resource;
  const rawExceptions = attributes.upcoming_exceptions ?? attributes.exceptions ?? [];
  return rawExceptions
    .map(normalizeServiceException)
    .filter((ex) => ex.type === "rescheduled" && Boolean(ex.exception_date && ex.override_start_time))
    .map((ex) => {
      const baseDate = parseLocalDate(ex.exception_date);
      const start = applyTime(baseDate, ex.override_start_time!);
      const endTime = ex.override_end_time || attributes.end_time;
      const end = endTime ? applyTime(baseDate, endTime) : addHours(start, 1);
      return {
        id: `service-${resource.id}-rescheduled-${ex.exception_date.slice(0, 10)}`,
        title: `${attributes.name} (${ex.reason || specialScheduleLabel})`,
        start,
        end: end > start ? end : addHours(start, 1),
        color: hashCalendarColor(attributes.name),
        readOnly: true,
        data: { source: "service", service: resource },
      };
    });
}

export function mapAppointmentToCalendarEvent(resource: AppointmentResource): CalendarEvent<CalendarEventData> {
  const { attributes } = resource;
  const start = parseSqlDateTime(attributes.scheduled_at);
  const member = attributes.member?.data;
  return {
    id: `appointment-${resource.id}`,
    title: member ? `${member.first_name} ${member.last_name}` : attributes.type_label,
    start,
    end: addMinutes(start, 30),
    color: attributes.category?.data?.attributes.color || APPOINTMENT_STATUS_COLOR[attributes.status],
    readOnly: true,
    data: { source: "appointment", appointment: resource },
  };
}
