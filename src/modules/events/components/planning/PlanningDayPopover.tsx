"use client";

import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { Plus } from "lucide-react";
import type { EventResource } from "@/modules/events/types";
import { useTranslation } from "@/context/i18n-context";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PopoverContent } from "@/components/ui/popover";
import { PlanningDayEventItem } from "./PlanningDayEventItem";

interface Props {
  day: Date;
  dayEvents: EventResource[];
  hasConflict: boolean;
  canCreate: boolean;
  onOpenCreateAtDate: (day: Date) => void;
}

export function PlanningDayPopover({ day, dayEvents, hasConflict, canCreate, onOpenCreateAtDate }: Props) {
  const { t, locale } = useTranslation();
  const dateLocale = locale === "en" ? enUS : es;

  return (
    <PopoverContent side="top" align="center" className="w-72 p-3.5 rounded-xl border border-border bg-card shadow-lg flex flex-col gap-2.5 z-50">
      <div className="flex items-center justify-between pb-1.5 border-b border-border/80">
        <span className="font-semibold text-xs text-foreground">
          {format(day, locale === "en" ? "EEEE, MMMM d" : "EEEE, d 'de' MMMM", { locale: dateLocale })}
        </span>
        <Badge variant={hasConflict ? "destructive" : "secondary"} className="text-[10px] font-mono px-1.5 py-0">
          {dayEvents.length} {dayEvents.length === 1 ? t("planning.popover.event") : t("planning.popover.events")}
        </Badge>
      </div>

      <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
        {dayEvents.map((evt) => (
          <PlanningDayEventItem key={evt.id} event={evt} />
        ))}
      </div>

      {canCreate && (
        <Button variant="ghost" size="sm" onClick={() => onOpenCreateAtDate(day)} className="w-full text-xs h-7 text-muted-foreground hover:text-foreground mt-1">
          <Plus className="size-3 mr-1" />
          <span>{t("planning.popover.add_event_day")}</span>
        </Button>
      )}
    </PopoverContent>
  );
}
