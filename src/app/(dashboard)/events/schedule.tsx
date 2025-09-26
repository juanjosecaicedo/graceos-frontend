import {useCalendarApp, ScheduleXCalendar} from '@schedule-x/react'
import {
  CalendarEventExternal,
  createViewDay,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
} from '@schedule-x/calendar'
import {createEventsServicePlugin} from '@schedule-x/events-service'
import 'temporal-polyfill/global'
import '@schedule-x/theme-default/dist/index.css'
import '@/app/schedule.css'
import {useEffect, useMemo, useState} from "react";
import {createDragAndDropPlugin} from "@schedule-x/drag-and-drop";
import {createEventModalPlugin} from "@schedule-x/event-modal";
import {translations, mergeLocales} from '@schedule-x/translations'
import {Event} from "@/types/events";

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

export default function Schedule({events}: {events: Event[]}) {
  const eventsService = useState(() => createEventsServicePlugin())[0]
  // ¡MEJORA AQUÍ! Memoiza la conversión de eventos
  const calendarEvents:  CalendarEventExternal[] = useMemo(() => {
    return events.map(event => ({
      id: event.id,
      title: event.title,
      // Usamos el formato que funciona
      start: Temporal.Instant.from(event.start).toZonedDateTimeISO('America/Bogota'),
      end: Temporal.Instant.from(event.end).toZonedDateTimeISO('America/Bogota'),
      description: event.description,
    }));
  }, [events]); // SOLO se recalcula si la prop 'events' cambia.

  const calendar = useCalendarApp({
    views: [createViewDay(), createViewWeek(), createViewMonthGrid(), createViewMonthAgenda()],
    defaultView: 'month-grid',
    plugins: [eventsService, createDragAndDropPlugin(), createEventModalPlugin()],
    theme: 'shadcn',
    locale: 'es-CO',
    timezone: 'America/Bogota',
    translations: mergeLocales(
      translations,
      {
        esCO: ES_CO_TRANSLATIONS
      }),
  })

  useEffect(() => {
    eventsService.set(calendarEvents)
  }, [calendarEvents]);

  return (
    <div className="">
      <ScheduleXCalendar calendarApp={calendar}/>
    </div>
  )
}