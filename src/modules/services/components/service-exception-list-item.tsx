"use client";

import { BellOff, CalendarClock, Edit, Trash2 } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ServiceExceptionAttributes, ServiceExceptionType } from "../types";

const TYPE_VARIANTS: Record<ServiceExceptionType, "destructive" | "secondary" | "outline"> = {
  cancelled: "destructive",
  replaced_by_event: "secondary",
  rescheduled: "outline",
};

interface ServiceExceptionListItemProps {
  item: ServiceExceptionAttributes & { id?: string | number };
  onEdit: (item: ServiceExceptionAttributes & { id?: string | number }) => void;
  onDelete: (id: string | number) => void;
  isDeleting?: boolean;
}

export function ServiceExceptionListItem({
  item,
  onEdit,
  onDelete,
  isDeleting,
}: ServiceExceptionListItemProps) {
  const { t } = useTranslation();
  const variant = TYPE_VARIANTS[item.type] ?? "destructive";
  const typeLabel = t(`services.exceptions.types.${item.type}`);
  const scheduleTime = item.override_end_time
    ? `${item.override_start_time} - ${item.override_end_time}`
    : (item.override_start_time ?? "");

  return (
    <div className="flex items-start justify-between gap-3 rounded-lg border p-3 text-sm">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{item.exception_date?.slice(0, 10)}</span>
          <Badge variant={variant}>{typeLabel}</Badge>
          {item.suppress_reminders && (
            <Badge variant="outline" className="gap-1 text-xs">
              <BellOff className="size-3" />
              {t("services.exceptions.list.no_reminder")}
            </Badge>
          )}
        </div>
        {item.type === "replaced_by_event" && item.replacement_event_title && (
          <p className="text-xs text-muted-foreground">
            {t("services.exceptions.list.replacement_event")}{" "}
            <span className="font-medium text-foreground">{item.replacement_event_title}</span>
          </p>
        )}
        {item.type === "rescheduled" && item.override_start_time && (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <CalendarClock className="size-3.5" />
            {t("services.exceptions.list.new_schedule", { time: scheduleTime })}
          </p>
        )}
        {item.reason && (
          <p className="text-xs text-muted-foreground">
            {t("services.exceptions.list.reason", { reason: item.reason })}
          </p>
        )}
        {item.notes && <p className="text-xs text-muted-foreground/80">{item.notes}</p>}
      </div>
      <div className="flex items-center gap-1">
        <Button type="button" variant="ghost" size="sm" className="size-7 p-0" onClick={() => onEdit(item)}>
          <Edit className="size-3.5" />
        </Button>
        {item.id && (
          <Button
            type="button" variant="ghost" size="sm"
            className="size-7 p-0 text-destructive hover:text-destructive"
            disabled={isDeleting}
            onClick={() => onDelete(item.id!)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
}
