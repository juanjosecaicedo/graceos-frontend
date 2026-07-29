"use client"

import { format } from "date-fns"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useTranslation } from "@/context/i18n-context"
import { EventForm } from "@/modules/events/components/EventForm"

interface QuickCreateEventDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Pre-filled from the calendar slot the user clicked/selected. */
  defaultStart: Date | null
  defaultEnd: Date | null
}

const DATETIME_LOCAL_FORMAT = "yyyy-MM-dd'T'HH:mm"

/**
 * Wraps the same EventForm used by /events/crear in a Dialog, so a calendar
 * slot click captures an event without leaving the calendar. Only the date
 * defaults differ (the slot's date/time, no ?start_date query param to read).
 */
export function QuickCreateEventDialog({
  open,
  onOpenChange,
  defaultStart,
  defaultEnd,
}: QuickCreateEventDialogProps) {
  const { t } = useTranslation()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t("calendar.new_event")}</DialogTitle>
        </DialogHeader>
        {open && (
          <EventForm
            mode="create"
            defaultStartDate={defaultStart ? format(defaultStart, DATETIME_LOCAL_FORMAT) : undefined}
            defaultEndDate={defaultEnd ? format(defaultEnd, DATETIME_LOCAL_FORMAT) : undefined}
            onSuccess={() => onOpenChange(false)}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
