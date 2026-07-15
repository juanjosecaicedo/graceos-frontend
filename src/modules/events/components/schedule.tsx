import { useCalendarApp, ScheduleXCalendar } from '@schedule-x/react'
import { createCurrentTimePlugin } from '@schedule-x/current-time'

import {
  CalendarEventExternal,
  CalendarConfig,
  createViewDay,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
} from '@schedule-x/calendar'
import { createEventsServicePlugin } from '@schedule-x/events-service'
import 'temporal-polyfill/global'
import '@schedule-x/theme-default/dist/index.css'
import '@/app/schedule.css'
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createDragAndDropPlugin } from "@schedule-x/drag-and-drop";
import { createEventModalPlugin } from "@schedule-x/event-modal";
import { translations, mergeLocales } from '@schedule-x/translations'
import { EventResource, EventUpdateData } from "@/modules/events/types";
import { ApiError } from "@/types/Api";
import { type Settings as SettingsType } from "@/lib/api/settings";
import { UseMutationResult } from "@tanstack/react-query";

const ES_CO_TRANSLATIONS = {
  'Today': 'Hoy',
  'View': 'Ver',
  'Week': 'Semana',
  'Month': 'Mes',
  'Day': 'Día',
  'Date': 'Fecha',
  'Month Grid': 'Cuadrícula de mes',
  'Month Agenda': 'Agenda de mes',
  'Add Event': 'Agregar evento',
  'Event Title': 'Título del evento',
  'Event Description': 'Descripción del evento',
  'Event Start Date': 'Fecha de inicio del evento',
  'Event End Date': 'Fecha de finalización del evento',
  'Event Time': 'Hora del evento',
};

interface ClickData {
  dateTime: string;
  view: string;
  clickType: 'date' | 'dateTime' | 'agendaDate';
}

function toInstant(dateStr: string): string {
  return dateStr.replace(' ', 'T') + (dateStr.includes('T') ? '' : 'Z')
}

export default function Schedule(
  { events, settings, updateEventMutation, onDateTimeClick }: {
    events: EventResource[],
    settings?: SettingsType,
    updateEventMutation: UseMutationResult<EventResource, ApiError, EventUpdateData, unknown>,
    onDateTimeClick?: (clickData: ClickData) => void
  }) {

  const config = useMemo(() => {
    return {
      system_timezone: settings?.system_timezone || 'America/Bogota',
      system_locale: settings?.system_locale || 'es-CO',
    }
  }, [settings])

  const eventsService = useState(() => createEventsServicePlugin())[0]
  const pendingUpdates = useRef(new Set<string | number>())
  const lastSyncedEvents = useRef<EventResource[]>([])

  const calendarEvents: CalendarEventExternal[] = useMemo(() => {
    return events.map(event => ({
      id: event.id,
      title: event.attributes.title,
      start: Temporal.Instant.from(toInstant(event.attributes.start_date)).toZonedDateTimeISO('America/Bogota'),
      end: Temporal.Instant.from(toInstant(event.attributes.end_date)).toZonedDateTimeISO('America/Bogota'),
      location: event.attributes.location,
      description: event.attributes.description,
    }));
  }, [events]);

  const eventsRef = useRef(events);
  useEffect(() => {
    eventsRef.current = events
  }, [events]);

  const handleEventUpdate = useCallback(async (updatedEvent: CalendarEventExternal) => {
    const start_date = updatedEvent.start.toPlainDateTime().toString().slice(0, 16);
    const end_date = updatedEvent.end.toPlainDateTime().toString().slice(0, 16);

    const originalEventFromProps = eventsRef.current.find((e) => e.id === updatedEvent.id)
    if (!originalEventFromProps) return

    pendingUpdates.current.add(updatedEvent.id)
    const payload: EventUpdateData = {
      id: originalEventFromProps.id,
      start_date,
      end_date,
    };
    try {
      await updateEventMutation.mutateAsync(payload);
      pendingUpdates.current.delete(updatedEvent.id)
    } catch {
      const originalCalendarEvent: CalendarEventExternal = {
        id: originalEventFromProps.id,
        title: originalEventFromProps.attributes.title,
        start: Temporal.Instant.from(toInstant(originalEventFromProps.attributes.start_date)).toZonedDateTimeISO('America/Bogota'),
        end: Temporal.Instant.from(toInstant(originalEventFromProps.attributes.end_date)).toZonedDateTimeISO('America/Bogota'),
        location: originalEventFromProps.attributes.location,
        description: originalEventFromProps.attributes.description,
      };
      eventsService.update(originalCalendarEvent);
    }
  }, [updateEventMutation, eventsService]);

  const calendar = useCalendarApp({
    theme: 'shadcn',
    views: [
      createViewDay(),
      createViewWeek(),
      createViewMonthGrid(),
      createViewMonthAgenda()
    ],
    defaultView: 'month-grid',
    isResponsive: true,
    plugins: [
      eventsService,
      createDragAndDropPlugin(),
      createEventModalPlugin(),
      createCurrentTimePlugin({
        fullWeekWidth: true
      })
    ],
    locale: config.system_locale as string,
    timezone: config.system_timezone as CalendarConfig["timezone"],
    translations: mergeLocales(
      translations,
      {
        esCO: ES_CO_TRANSLATIONS
      }),
    callbacks: {
      onEventUpdate: handleEventUpdate,
      onDoubleClickDate: (date) => {
        const clickData: ClickData = {
          dateTime: date.toString(),
          view: 'month-grid',
          clickType: 'date'
        }
        if (onDateTimeClick) {
          onDateTimeClick(clickData);
        }
      },
      onDoubleClickDateTime: (dateTime) => {
        const clickData: ClickData = {
          dateTime: dateTime.toString(),
          view: 'week',
          clickType: 'dateTime'
        }
        if (onDateTimeClick) {
          onDateTimeClick(clickData);
        }
      },
    },
  })

  useEffect(() => {
    const hasRealChanges = JSON.stringify(lastSyncedEvents.current) !== JSON.stringify(events)
    if (hasRealChanges && (pendingUpdates.current.size === 0 || lastSyncedEvents.current.length === 0)) {
      eventsService.set(calendarEvents)
      lastSyncedEvents.current = [...events]
    }
  }, [calendarEvents, eventsService, events]);

  return (
    <div className="">
      <ScheduleXCalendar calendarApp={calendar} />
    </div>
  )
}
