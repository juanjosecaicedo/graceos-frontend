"use client";

import { isValid, format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EventForm } from "@/modules/events/components/EventForm";
import { CalendarPlus } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

interface PlanningCreateEventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultStart: Date | null;
  defaultEnd: Date | null;
  defaultChurchId?: number;
  onSuccess?: () => void;
}

const DATETIME_LOCAL_FORMAT = "yyyy-MM-dd'T'HH:mm";

export function PlanningCreateEventDialog({
  open,
  onOpenChange,
  defaultStart,
  defaultEnd,
  defaultChurchId,
  onSuccess,
}: PlanningCreateEventDialogProps) {
  const { t } = useTranslation();

  const safeDefaultStartDate =
    defaultStart && isValid(defaultStart)
      ? format(defaultStart, DATETIME_LOCAL_FORMAT)
      : undefined;

  const safeDefaultEndDate =
    defaultEnd && isValid(defaultEnd)
      ? format(defaultEnd, DATETIME_LOCAL_FORMAT)
      : undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[90vh] overflow-y-auto sm:max-w-3xl"
        aria-describedby="planning-create-dialog-description"
      >
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
              <CalendarPlus className="size-4" />
            </div>
            <div>
              <DialogTitle className="text-lg">
                {t("planning.create_dialog.title")}
              </DialogTitle>
              <DialogDescription id="planning-create-dialog-description" className="text-xs text-muted-foreground">
                {t("planning.create_dialog.description")}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        {open && (
          <EventForm
            mode="create"
            defaultStartDate={safeDefaultStartDate}
            defaultEndDate={safeDefaultEndDate}
            defaultChurchId={defaultChurchId}
            defaultStatus="draft"
            onSuccess={() => {
              onOpenChange(false);
              onSuccess?.();
            }}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

