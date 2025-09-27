import {useCalendarApp, ScheduleXCalendar} from '@schedule-x/react'
import {
  CalendarEventExternal,
  CalendarConfig,
  createViewDay,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
} from '@schedule-x/calendar'
import {createEventsServicePlugin} from '@schedule-x/events-service'
import 'temporal-polyfill/global'
import '@schedule-x/theme-default/dist/index.css'
import '@/app/schedule.css'
import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {createDragAndDropPlugin} from "@schedule-x/drag-and-drop";
import {createEventModalPlugin} from "@schedule-x/event-modal";
import {translations, mergeLocales} from '@schedule-x/translations'
import {Event, EventUpdateData} from "@/types/events";
import {type Settings as SettingsType} from "@/lib/api/settings";
import {UseMutationResult} from "@tanstack/react-query";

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

export default function Schedule(
  {events, settings, updateEventMutation, onDateTimeClick}: {
    events: Event[],
    settings?: SettingsType,
    updateEventMutation: UseMutationResult<any, any, EventUpdateData, any>,
    onDateTimeClick?: (clickData: ClickData) => void

  }) {

  const config = useMemo(() => {
    return {
      system_timezone: settings?.system_timezone || 'America/Bogota',
      system_locale: settings?.system_locale || 'es-CO',
    }
  }, [settings])

  const eventsService = useState(() => createEventsServicePlugin())[0]
  const pendingUpdates = useRef(new Set<string | number>()) // ← IDs de eventos siendo actualizados
  const lastSyncedEvents = useRef<Event[]>([]) // ← Última versión sincronizada

  const calendarEvents: CalendarEventExternal[] = useMemo(() => {
    return events.map(event => ({
      id: event.id,
      title: event.title,
      start: Temporal.Instant.from(event.start).toZonedDateTimeISO('America/Bogota'),
      end: Temporal.Instant.from(event.end).toZonedDateTimeISO('America/Bogota'),
      location: event.location,
      description: event.description,
    }));
  }, [events]);

  const eventsRef = useRef(events);
  useEffect(() => {
    eventsRef.current = events
  }, [events]);

  const handleEventUpdate = useCallback(async (updatedEvent: CalendarEventExternal) => {
    const start = updatedEvent.start.toPlainDateTime().toString().slice(0, 16);
    const end = updatedEvent.end.toPlainDateTime().toString().slice(0, 16);

    const originalEventFromProps = eventsRef.current.find((e) => e.id === updatedEvent.id)
    if (!originalEventFromProps) return

    pendingUpdates.current.add(updatedEvent.id)
    const payload: EventUpdateData = {
      ...originalEventFromProps,
      id: originalEventFromProps.id as number,
      start: start,
      end: end,
    };
    try {
      await updateEventMutation.mutateAsync(payload);
      pendingUpdates.current.delete(updatedEvent.id)
    } catch (e) {
      const originalCalendarEvent: CalendarEventExternal = {
        id: originalEventFromProps.id,
        title: originalEventFromProps.title,
        start: Temporal.Instant.from(originalEventFromProps.start).toZonedDateTimeISO('America/Bogota'),
        end: Temporal.Instant.from(originalEventFromProps.end).toZonedDateTimeISO('America/Bogota'),
        location: originalEventFromProps.location,
        description: originalEventFromProps.description,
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
      createEventModalPlugin()],
    locale: config.system_locale as string,
    timezone: config.system_timezone as CalendarConfig["timezone"],
    translations: mergeLocales(
      translations,
      {
        esCO: ES_CO_TRANSLATIONS
      }),
    callbacks: {
      onEventUpdate: handleEventUpdate,
      //Para vista de mes (month grid)
      onDoubleClickDate: (date, e) => {
        console.log("onClickDate", date)
        const clickData: ClickData = {
          dateTime: date.toString(),
          view: 'month-grid',
          clickType: 'date'
        }
        console.log('Click en fecha (mes):', clickData);
        if (onDateTimeClick) {
          onDateTimeClick(clickData);
        }
      },

      // ← Handler para clicks en tiempo (vistas semana/día)
      onDoubleClickDateTime: (dateTime, e) => {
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
      <ScheduleXCalendar calendarApp={calendar}/>
    </div>
  )
}