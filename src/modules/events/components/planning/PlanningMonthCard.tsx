"use client";

import { format, isSameMonth } from "date-fns";
import type { EventResource } from "@/modules/events/types";
import { Card } from "@/components/ui/card";
import { PlanningDayCell } from "./PlanningDayCell";

interface Props {
  name: string;
  selectedYear: number;
  monthIndex: number;
  days: Date[];
  weekdays: string[];
  eventsByDate: Map<string, EventResource[]>;
  canCreate: boolean;
  onCellClick: (day: Date, dayEvents: EventResource[]) => void;
  onOpenCreateAtDate: (day: Date) => void;
}

export function PlanningMonthCard({
  name,
  selectedYear,
  monthIndex,
  days,
  weekdays,
  eventsByDate,
  canCreate,
  onCellClick,
  onOpenCreateAtDate,
}: Props) {
  return (
    <Card className="border border-border/80 bg-card rounded-2xl p-4 shadow-2xs hover:shadow-xs transition-shadow flex flex-col">
      <div className="mb-3 px-1 flex items-center justify-between">
        <h3 className="font-semibold text-sm capitalize text-foreground tracking-tight">{name}</h3>
        <span className="text-[11px] font-mono text-muted-foreground/70">{selectedYear}</span>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
        {weekdays.map((dayLabel, idx) => (
          <span key={idx} className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider py-0.5">
            {dayLabel}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 flex-1">
        {days.map((day, dayIndex) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const dayEvents = eventsByDate.get(dateStr) ?? [];
          const isCurrentMonth = isSameMonth(day, new Date(selectedYear, monthIndex, 1));

          return (
            <PlanningDayCell
              key={dayIndex}
              day={day}
              dayEvents={dayEvents}
              isCurrentMonth={isCurrentMonth}
              canCreate={canCreate}
              onCellClick={onCellClick}
              onOpenCreateAtDate={onOpenCreateAtDate}
            />
          );
        })}
      </div>
    </Card>
  );
}
