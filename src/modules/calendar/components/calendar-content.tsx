"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";
import { EventCalendar } from "@/components/reui/event-calendar/event-calendar";
import { EventCalendarContent } from "@/components/reui/event-calendar/event-calendar-content";
import {
  EventCalendarNav,
  EventCalendarToolbar,
} from "@/components/reui/event-calendar/event-calendar-nav";
import { usePermissions } from "@/components/auth/permission-guard";
import ChruchComboboxField from "@/components/church-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useCalendarEvents } from "@/modules/calendar/hooks/useCalendarEvents";
import { useCalendarI18n } from "@/modules/calendar/hooks/useCalendarI18n";
import { useCalendarInteractions } from "@/modules/calendar/hooks/useCalendarInteractions";
import { QuickCreateEventDialog } from "@/modules/calendar/components/quick-create-event-dialog";
import { useIsMobile } from "@/hooks/use-mobile";

export default function CalendarContent() {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const canCreateEvents = hasPermission(PERMISSIONS.EVENTS.CREATE);
  const canEditEvents = hasPermission(PERMISSIONS.EVENTS.EDIT);
  const [churchId, setChurchId] = useState<number | undefined>(undefined);
  const { events, onRangeChange, isFetching } = useCalendarEvents(churchId);
  const { locale: dateFnsLocale, i18n } = useCalendarI18n();
  const isMobile = useIsMobile();
  const { createDraft, setCreateDraft, openOccurrence, openCreateDraft, createEventAt, onEventUpdate } =
    useCalendarInteractions(canCreateEvents, canEditEvents);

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
            e.preventDefault();
            openOccurrence(occurrence);
          }}
          onEventUpdate={onEventUpdate}
          interactions={{ drag: canEditEvents, resize: canEditEvents, selectSlot: canCreateEvents }}
          className="h-[720px] w-full"
        >
          <div className="flex flex-wrap items-center gap-2 pe-2">
            <EventCalendarNav className="min-w-0 flex-1" />
            <EventCalendarToolbar className="flex-wrap justify-between">
              <ChruchComboboxField
                type="openField"
                placeholder={t("calendar.filter_church")}
                value={churchId}
                asFilter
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
