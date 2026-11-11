"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import type { DailyVerseAssignmentResource } from "../types";
import { getAssignmentStatusStyle } from "../utils/status-styles";

interface Props {
  year: number;
  month: number;
  assignments: DailyVerseAssignmentResource[];
  canAssign: boolean;
  onChangeMonth: (year: number, month: number) => void;
}

export function AssignmentsCalendarView({
  year,
  month,
  assignments,
  canAssign,
  onChangeMonth,
}: Props) {
  const { t, locale } = useTranslation();

  const firstDay = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const startWeekday = (firstDay.getDay() + 6) % 7;

  const byDate = new Map<string, DailyVerseAssignmentResource>();
  assignments.forEach((item) => {
    const key = item.attributes.active_date || item.attributes.assigned_date;
    if (item.attributes.active_date || !byDate.has(key)) {
      byDate.set(key, item);
    }
  });

  const monthTitle = firstDay.toLocaleDateString(locale === "en" ? "en-US" : "es-CO", {
    month: "long",
    year: "numeric",
  });

  const handlePrev = () => {
    if (month === 1) onChangeMonth(year - 1, 12);
    else onChangeMonth(year, month - 1);
  };

  const handleNext = () => {
    if (month === 12) onChangeMonth(year + 1, 1);
    else onChangeMonth(year, month + 1);
  };

  const weekdays = [
    t("daily_verse.calendar.mon"),
    t("daily_verse.calendar.tue"),
    t("daily_verse.calendar.wed"),
    t("daily_verse.calendar.thu"),
    t("daily_verse.calendar.fri"),
    t("daily_verse.calendar.sat"),
    t("daily_verse.calendar.sun"),
  ];

  const cells: Array<{ day: number | null; dateStr?: string }> = [];
  for (let i = 0; i < startWeekday; i++) cells.push({ day: null });
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    cells.push({ day: d, dateStr: `${year}-${mm}-${dd}` });
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="capitalize">{monthTitle}</CardTitle>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="icon" onClick={handlePrev}>
            <ChevronLeft className="size-4" />
          </Button>
          <Button type="button" variant="outline" size="icon" onClick={handleNext}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-muted-foreground mb-2">
          {weekdays.map((w) => (
            <div key={w}>{w}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {cells.map((cell, idx) => {
            if (!cell.day || !cell.dateStr) {
              return <div key={`empty-${idx}`} className="min-h-24 rounded-lg bg-muted/20" />;
            }
            const item = byDate.get(cell.dateStr);
            const attrs = item?.attributes;

            return (
              <div
                key={cell.dateStr}
                className={cn(
                  "min-h-24 rounded-lg border p-2 flex flex-col justify-between gap-1 text-left transition-colors",
                  item ? "bg-card hover:border-primary/40" : "bg-muted/10",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{cell.day}</span>
                  {!item && canAssign && (
                    <Link
                      href={`/${locale}/platform/daily-verses/create?date=${cell.dateStr}`}
                      className="text-muted-foreground hover:text-primary"
                      title={t("daily_verse.actions.assign")}
                    >
                      <Plus className="size-3.5" />
                    </Link>
                  )}
                </div>

                {item && attrs ? (
                  <Link
                    href={`/${locale}/platform/daily-verses/${item.id}`}
                    className="space-y-1 block"
                  >
                    <p className="text-xs font-medium truncate">
                      {attrs.member_name}
                    </p>
                    {attrs.member_church_name && (
                      <p className="text-[10px] text-muted-foreground truncate">
                        {attrs.member_church_name}
                      </p>
                    )}
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-[10px] px-1.5 py-0",
                        getAssignmentStatusStyle(attrs.status),
                      )}
                    >
                      {attrs.status_label}
                    </Badge>
                  </Link>
                ) : (
                  <span className="text-[11px] text-muted-foreground/60">
                    {t("daily_verse.calendar.unassigned")}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

