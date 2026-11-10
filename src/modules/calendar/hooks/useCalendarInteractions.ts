"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addHours, format } from "date-fns";
import type {
  EventCalendarOccurrence,
  EventCalendarProposedUpdate,
  EventCalendarSlotInfo,
  EventCalendarUpdateResult,
} from "@/components/reui/event-calendar/event-calendar-types";
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations";
import type { CalendarEventData } from "@/modules/calendar/types";

const SQL_DATETIME_FORMAT = "yyyy-MM-dd HH:mm:ss";

interface CreateDraft {
  start: Date;
  end: Date;
}

export function useCalendarInteractions(canCreateEvents: boolean, canEditEvents: boolean) {
  const router = useRouter();
  const { updateEvent } = useEventsMutations();
  const [createDraft, setCreateDraft] = useState<CreateDraft | null>(null);

  const openOccurrence = (occurrence: EventCalendarOccurrence<CalendarEventData>) => {
    const data = occurrence.event.data;
    if (!data) return;
    if (data.source === "event" && data.event) router.push(`/events/${data.event.id}`);
    else if (data.source === "appointment" && data.appointment) router.push(`/appointments/${data.appointment.id}`);
    else if (data.source === "service") router.push("/services");
  };

  const openCreateDraft = (start: Date, end?: Date) => {
    if (!canCreateEvents) return;
    setCreateDraft({ start, end: end ?? addHours(start, 1) });
  };

  const createEventAt = (slot: EventCalendarSlotInfo) => openCreateDraft(slot.date, slot.end);

  const onEventUpdate = (update: EventCalendarProposedUpdate<CalendarEventData>): EventCalendarUpdateResult => {
    const data = update.event.data;
    if (!canEditEvents || data?.source !== "event" || !data.event) return false;
    updateEvent.mutate({
      id: data.event.id,
      start_date: format(update.start, SQL_DATETIME_FORMAT),
      end_date: format(update.end, SQL_DATETIME_FORMAT),
    });
    return true;
  };

  return { createDraft, setCreateDraft, openOccurrence, openCreateDraft, createEventAt, onEventUpdate };
}

