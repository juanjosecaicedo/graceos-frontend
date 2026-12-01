"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import type { DailyVerseAssignmentResource } from "../types";
import { buildMonthGrid, formatLocalDateKey, indexAssignmentsByDate } from "../utils/calendarGrid";
import { CalendarDayCell } from "./dashboard/CalendarDayCell";

interface Props {
  year: number;
  month: number;
  assignments: DailyVerseAssignmentResource[];
  canAssign: boolean;
  isLoading?: boolean;
  onChangeMonth: (year: number, month: number) => void;
}

export function AssignmentsCalendarView({ year, month, assignments, canAssign, isLoading = false, onChangeMonth }: Props) {
  const { t, locale } = useTranslation();
  const now = new Date();
  const todayStr = formatLocalDateKey(now);
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1;

  const { daysInMonth, cells } = buildMonthGrid(year, month);
  const byDate = indexAssignmentsByDate(assignments);
  const monthTitle = new Date(year, month - 1, 1).toLocaleDateString(locale === "en" ? "en-US" : "es-CO", {
    month: "long",
    year: "numeric",
  });

  const WEEKDAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

  const handlePrev = () => (month === 1 ? onChangeMonth(year - 1, 12) : onChangeMonth(year, month - 1));
  const handleNext = () => (month === 12 ? onChangeMonth(year + 1, 1) : onChangeMonth(year, month + 1));

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-3">
          <CardTitle className="capitalize">{monthTitle}</CardTitle>
          <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
            {t("daily_verse.calendar.coverage", { assigned: byDate.size, total: daysInMonth })}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {!isCurrentMonth && (
            <Button type="button" variant="outline" size="sm" onClick={() => onChangeMonth(now.getFullYear(), now.getMonth() + 1)}>
              {t("daily_verse.calendar.today")}
            </Button>
          )}
          <Button type="button" variant="outline" size="icon-sm" onClick={handlePrev} aria-label={t("common.previous")}>
            <ChevronLeft className="size-4" />
          </Button>
          <Button type="button" variant="outline" size="icon-sm" onClick={handleNext} aria-label={t("common.next")}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="mb-2 grid grid-cols-7 gap-2 text-center text-xs font-medium text-muted-foreground">
            {WEEKDAY_KEYS.map((key) => <div key={key}>{t(`daily_verse.calendar.${key}`)}</div>)}
          </div>
          {isLoading ? (
            <div className="grid grid-cols-7 gap-2">
              {cells.map((_, idx) => <Skeleton key={idx} className="min-h-26 w-full rounded-lg" />)}
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-2">
              {cells.map((cell, idx) =>
                cell.day && cell.dateStr ? (
                  <CalendarDayCell
                    key={cell.dateStr}
                    day={cell.day}
                    dateStr={cell.dateStr}
                    isToday={cell.dateStr === todayStr}
                    isWeekend={idx % 7 >= 5}
                    item={byDate.get(cell.dateStr)}
                    canAssign={canAssign}
                  />
                ) : (
                  <div key={`empty-${idx}`} className="min-h-26 rounded-lg bg-muted/15" />
                ),
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
