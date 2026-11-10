import { addHours, addMinutes, setHours, setMinutes, setSeconds } from "date-fns";
import type { CalendarEvent } from "@/components/reui/event-calendar/event-calendar-types";
import type { AppointmentResource } from "@/modules/appointments/types";
import type { EventResource } from "@/modules/events/types";
import type { ServiceResource } from "@/modules/services/types";
import { SERVICE_DAY_TO_WEEKDAY, type CalendarEventData } from "@/modules/calendar/types";
import { APPOINTMENT_STATUS_COLOR, hashCalendarColor, parseSqlDateTime } from "./calendarColorUtils";

function applyTime(date: Date, time: string): Date {
  const [hours, minutes, seconds] = time.split(":").map(Number);
  return setSeconds(setMinutes(setHours(date, hours), minutes), seconds || 0);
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
  const start = applyTime(new Date(), attributes.start_time);
  const end = attributes.end_time ? applyTime(start, attributes.end_time) : addHours(start, 1);
  return {
    id: `service-${resource.id}`,
    title: attributes.name,
    start,
    end: end > start ? end : addHours(start, 1),
    recurrence: { freq: "weekly", byWeekday: [SERVICE_DAY_TO_WEEKDAY[attributes.day]] },
    color: hashCalendarColor(attributes.name),
    readOnly: true,
    data: { source: "service", service: resource },
  };
}

export function mapAppointmentToCalendarEvent(
  resource: AppointmentResource,
): CalendarEvent<CalendarEventData> {
  const { attributes } = resource;
  const start = parseSqlDateTime(attributes.scheduled_at);
  const member = attributes.member?.data;
  const title = member ? `${member.first_name} ${member.last_name}` : attributes.type_label;
  return {
    id: `appointment-${resource.id}`,
    title,
    start,
    end: addMinutes(start, 30),
    color: attributes.category?.data?.attributes.color || APPOINTMENT_STATUS_COLOR[attributes.status],
    readOnly: true,
    data: { source: "appointment", appointment: resource },
  };
}
