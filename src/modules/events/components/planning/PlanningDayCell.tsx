"use client";

import { format, isToday } from "date-fns";
import type { EventResource } from "@/modules/events/types";
import { useTranslation } from "@/context/i18n-context";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { PlanningDayPopover } from "./PlanningDayPopover";
import { cn } from "cn";

interface Props {
  day: Date;
  dayEvents: EventResource[];
  isCurrentMonth: boolean;
  canCreate: boolean;
  onCellClick: (day: Date, dayEvents: EventResource[]) => void;
  onOpenCreateAtDate: (day: Date) => void;
}

export function PlanningDayCell({
  day,
  dayEvents,
  isCurrentMonth,
  canCreate,
  onCellClick,
  onOpenCreateAtDate,
}: Props) {
  const { t } = useTranslation();
  const isCurrentDay = isToday(day);
  const hasConflict = dayEvents.some((e) => e.attributes.has_conflict);
  const hasDraft = dayEvents.some((e) => e.attributes.status === "draft");

  if (dayEvents.length > 0) {
    return (
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "relative aspect-square flex items-center justify-center rounded-lg text-xs font-medium transition-all group focus:outline-none focus:ring-1 focus:ring-primary",
              !isCurrentMonth && "text-muted-foreground/30",
              hasConflict && "bg-rose-500/15 border-2 border-rose-500 text-rose-700 dark:text-rose-400 font-bold shadow-xs animate-pulse",
              !hasConflict && hasDraft && "bg-amber-500/10 border-2 border-amber-500/60 text-amber-700 dark:text-amber-400 font-semibold",
              !hasConflict && !hasDraft && "bg-purple-500/10 border-2 border-purple-500/60 text-purple-700 dark:text-purple-300 font-semibold",
              isCurrentDay && !hasConflict && "ring-1 ring-primary"
            )}
          >
            <span>{format(day, "d")}</span>
            {hasConflict ? (
              <span className="absolute -top-1 -right-1 size-2 rounded-full bg-rose-500 ring-2 ring-background" />
            ) : (
              <span className={cn("absolute bottom-0.5 size-1 rounded-full", hasDraft ? "bg-amber-500" : "bg-purple-500")} />
            )}
          </button>
        </PopoverTrigger>
        <PlanningDayPopover day={day} dayEvents={dayEvents} hasConflict={hasConflict} canCreate={canCreate} onOpenCreateAtDate={onOpenCreateAtDate} />
      </Popover>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onCellClick(day, dayEvents)}
      className={cn(
        "aspect-square flex items-center justify-center rounded-lg text-xs font-normal transition-colors hover:bg-muted/50 focus:outline-none",
        !isCurrentMonth ? "text-muted-foreground/30" : "text-foreground",
        isCurrentDay && "font-bold text-primary ring-1 ring-primary/40 bg-primary/5"
      )}
      title={canCreate ? t("planning.popover.click_to_schedule") : undefined}
    >
      {format(day, "d")}
    </button>
  );
}
