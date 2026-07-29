"use client"

import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { PlusIcon } from "lucide-react"

import { EventCalendar } from "@/components/reui/event-calendar/event-calendar"
import { EventCalendarContent } from "@/components/reui/event-calendar/event-calendar-content"
import {
  EventCalendarNav,
  EventCalendarToolbar,
} from "@/components/reui/event-calendar/event-calendar-nav"
import type {
  EventCalendarOccurrence,
  EventCalendarSlotInfo,
} from "@/components/reui/event-calendar/event-calendar-types"
import { usePermissions } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"
import { useCalendarEvents } from "@/modules/calendar/hooks/useCalendarEvents"
import { useCalendarI18n } from "@/modules/calendar/hooks/useCalendarI18n"
import type { CalendarEventData } from "@/modules/calendar/types"

export default function CalendarContent() {
  const router = useRouter()
  const { t } = useTranslation()
  const { hasPermission } = usePermissions()
  const canCreateEvents = hasPermission(PERMISSIONS.EVENTS.CREATE)
  const { events, onRangeChange, isFetching } = useCalendarEvents()
  const { locale: dateFnsLocale, i18n } = useCalendarI18n()

  // Each source is managed by its own module - a calendar click hands off to
  // that module's detail page instead of an inline edit dialog.
  const openOccurrence = (occurrence: EventCalendarOccurrence<CalendarEventData>) => {
    const data = occurrence.event.data
    if (!data) return
    if (data.source === "event" && data.event) {
      router.push(`/events/${data.event.id}`)
    } else if (data.source === "appointment" && data.appointment) {
      router.push(`/appointments/${data.appointment.id}`)
    } else if (data.source === "service") {
      router.push("/services")
    }
  }

  const createEventAt = (slot: EventCalendarSlotInfo) => {
    if (!canCreateEvents) return
    const start_date = format(slot.date, "yyyy-MM-dd'T'HH:mm")
    router.push(`/events/crear?start_date=${encodeURIComponent(start_date)}`)
  }

  return (
    <Card className="w-full py-0">
      <CardContent className="p-0">
        <EventCalendar
          events={events}
          defaultView="month"
          loading={isFetching}
          locale={dateFnsLocale}
          i18n={i18n}
          onRangeChange={onRangeChange}
          onSlotClick={createEventAt}
          onEventClick={(occurrence, e) => {
            // open the source module's detail page instead of the built-in
            // selection tint
            e.preventDefault()
            openOccurrence(occurrence)
          }}
          // read-only aggregate: editing happens in each source module, not
          // via drag/resize on the calendar itself
          interactions={{ drag: false, resize: false, selectSlot: canCreateEvents }}
          className="h-[720px] w-full"
        >
          <div className="flex flex-wrap items-center gap-2 pe-2">
            <EventCalendarNav className="min-w-0 flex-1" />
            {canCreateEvents && (
              <EventCalendarToolbar>
                <Button size="sm" onClick={() => router.push("/events/crear")}>
                  <PlusIcon className="size-4" aria-hidden="true" />
                  {t("calendar.new_event")}
                </Button>
              </EventCalendarToolbar>
            )}
          </div>
          <EventCalendarContent />
        </EventCalendar>
      </CardContent>
    </Card>
  )
}
