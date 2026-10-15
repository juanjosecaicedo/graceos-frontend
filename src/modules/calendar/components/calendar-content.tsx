"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addHours, format } from "date-fns";
import { PlusIcon } from "lucide-react";

import { EventCalendar } from "@/components/reui/event-calendar/event-calendar";
import { EventCalendarContent } from "@/components/reui/event-calendar/event-calendar-content";
import {
  EventCalendarNav,
  EventCalendarToolbar,
} from "@/components/reui/event-calendar/event-calendar-nav";
import type {
  EventCalendarOccurrence,
  EventCalendarProposedUpdate,
  EventCalendarSlotInfo,
  EventCalendarUpdateResult,
} from "@/components/reui/event-calendar/event-calendar-types";
import { usePermissions } from "@/components/auth/permission-guard";
import ChruchComboboxField from "@/components/church-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations";
import { useCalendarEvents } from "@/modules/calendar/hooks/useCalendarEvents";
import { useCalendarI18n } from "@/modules/calendar/hooks/useCalendarI18n";
import { QuickCreateEventDialog } from "@/modules/calendar/components/quick-create-event-dialog";
import type { CalendarEventData } from "@/modules/calendar/types";
import { useIsMobile } from "@/hooks/use-mobile";

const SQL_DATETIME_FORMAT = "yyyy-MM-dd HH:mm:ss";

interface CreateDraft {
  start: Date;
  end: Date;
}

export default function CalendarContent() {
  const router = useRouter();
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const canCreateEvents = hasPermission(PERMISSIONS.EVENTS.CREATE);
  const canEditEvents = hasPermission(PERMISSIONS.EVENTS.EDIT);
  const [churchId, setChurchId] = useState<number | undefined>(undefined);
  const { events, onRangeChange, isFetching } = useCalendarEvents(churchId);
  const { locale: dateFnsLocale, i18n } = useCalendarI18n();
  const { updateEvent } = useEventsMutations();
  const [createDraft, setCreateDraft] = useState<CreateDraft | null>(null);
  const isMobile = useIsMobile();

  // Each source is managed by its own module - a calendar click hands off to
  // that module's detail page instead of an inline edit dialog.
  const openOccurrence = (
    occurrence: EventCalendarOccurrence<CalendarEventData>,
  ) => {
    const data = occurrence.event.data;
    if (!data) return;
    if (data.source === "event" && data.event) {
      router.push(`/events/${data.event.id}`);
    } else if (data.source === "appointment" && data.appointment) {
      router.push(`/appointments/${data.appointment.id}`);
    } else if (data.source === "service") {
      router.push("/services");
    }
  };

  const openCreateDraft = (start: Date, end?: Date) => {
    if (!canCreateEvents) return;
    setCreateDraft({ start, end: end ?? addHours(start, 1) });
  };

  const createEventAt = (slot: EventCalendarSlotInfo) =>
    openCreateDraft(slot.date, slot.end);

  // Drag/resize persist through the same mutation (+ optimistic cache
  // update) as the events module's own forms - services/appointments are
  // mapped readOnly so this only ever fires for "event" occurrences.
  const onEventUpdate = (
    update: EventCalendarProposedUpdate<CalendarEventData>,
  ): EventCalendarUpdateResult => {
    const data = update.event.data;
    if (!canEditEvents || data?.source !== "event" || !data.event) return false;
    updateEvent.mutate({
      id: data.event.id,
      start_date: format(update.start, SQL_DATETIME_FORMAT),
      end_date: format(update.end, SQL_DATETIME_FORMAT),
    });
    return true;
  };

  return (
    <Card className="w-full py-0">
      <CardContent className="p-0">
        <EventCalendar
          events={events}
          defaultView={isMobile ? "agenda" : "month"}
          loading={isFetching}
          locale={dateFnsLocale}
          i18n={i18n}
          onRangeChange={onRangeChange}
          onSlotClick={createEventAt}
          onEventClick={(occurrence, e) => {
            // open the source module's detail page instead of the built-in
            // selection tint
            e.preventDefault();
            openOccurrence(occurrence);
          }}
          onEventUpdate={onEventUpdate}
          interactions={{
            drag: canEditEvents,
            resize: canEditEvents,
            selectSlot: canCreateEvents,
          }}
          className="h-[720px] w-full"
        >
          <div className="flex flex-wrap items-center gap-2 pe-2">
            <EventCalendarNav className="min-w-0 flex-1" />
            <EventCalendarToolbar className="flex-wrap justify-between">
              <ChruchComboboxField
                type="openField"
                placeholder={t("calendar.filter_church")}
                value={churchId}
                onChange={setChurchId}
                enabledClearButton
                className="w-55"
              />
              {canCreateEvents && (
                <Button size="sm" onClick={() => openCreateDraft(new Date())}>
                  <PlusIcon className="size-4" aria-hidden="true" />
                  {t("calendar.new_event")}
                </Button>
              )}
            </EventCalendarToolbar>
          </div>
          <EventCalendarContent />
        </EventCalendar>
      </CardContent>

      <QuickCreateEventDialog
        open={!!createDraft}
        onOpenChange={(open) => !open && setCreateDraft(null)}
        defaultStart={createDraft?.start ?? null}
        defaultEnd={createDraft?.end ?? null}
      />
    </Card>
  );
}
