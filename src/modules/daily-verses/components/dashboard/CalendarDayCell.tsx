"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import type { DailyVerseAssignmentResource } from "../../types";
import { getAssignmentStatusStyle } from "../../utils/status-styles";

interface CalendarDayCellProps {
  day: number;
  dateStr: string;
  isToday: boolean;
  isWeekend: boolean;
  item?: DailyVerseAssignmentResource;
  canAssign: boolean;
}

export function CalendarDayCell({
  day,
  dateStr,
  isToday,
  isWeekend,
  item,
  canAssign,
}: CalendarDayCellProps) {
  const { t, locale } = useTranslation();
  const attrs = item?.attributes;

  return (
    <div
      className={cn(
        "group min-h-26 rounded-lg border p-2 flex flex-col justify-between gap-1.5 text-left transition-colors",
        item ? "bg-card hover:border-primary/40 hover:shadow-xs" : isWeekend ? "bg-muted/25" : "bg-muted/10",
        isToday && "border-primary/60 bg-primary/4 ring-1 ring-primary/25",
      )}
    >
      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center justify-center text-xs font-semibold tabular-nums",
              isToday ? "size-6 rounded-full bg-primary text-primary-foreground" : "text-foreground",
            )}
          >
            {day}
          </span>
          {isToday && (
            <span className="text-[10px] font-semibold uppercase tracking-wide text-primary">
              {t("daily_verse.calendar.today")}
            </span>
          )}
        </div>
        {!item && canAssign && (
          <Link
            href={`/${locale}/platform/daily-verses/create?date=${dateStr}`}
            className="rounded p-0.5 text-muted-foreground opacity-60 transition-opacity hover:bg-primary/10 hover:text-primary group-hover:opacity-100 focus-visible:opacity-100"
            title={t("daily_verse.actions.assign")}
          >
            <Plus className="size-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      {item && attrs ? (
        <Link href={`/${locale}/platform/daily-verses/${item.id}`} className="block space-y-1">
          <p className="truncate text-xs font-medium leading-tight">{attrs.member_name}</p>
          {attrs.member_church_name && (
            <p className="truncate text-[10px] text-muted-foreground">{attrs.member_church_name}</p>
          )}
          <Badge variant="outline" className={cn("px-1.5 py-0 text-[10px]", getAssignmentStatusStyle(attrs.status))}>
            {attrs.status_label}
          </Badge>
        </Link>
      ) : (
        <span className="text-[11px] text-muted-foreground/55">{t("daily_verse.calendar.unassigned")}</span>
      )}
    </div>
  );
}
