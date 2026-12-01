"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { CalendarDay } from "../../types";

interface Props {
  day: CalendarDay;
  canCreate: boolean;
  maxPerDay: number;
  isSystem: boolean;
}

/** One cell of the month: its questions, and a link to add more while there is room. */
export function ChallengeCalendarDay({ day, canCreate, maxPerDay, isSystem }: Props) {
  const { t, locale } = useTranslation();
  const dayNumber = Number(day.date.slice(8, 10));
  const isEmpty = day.questions.length === 0;
  const hasChurch = day.questions.some((q) => !q.is_global);
  const answers = day.questions.reduce((sum, q) => sum + q.answers_count, 0);
  // Global and church questions fill separate slots: system users add global ones.
  const churchCount = day.questions.filter((q) => !q.is_global).length;
  const slotsUsed = isSystem ? day.questions.length - churchCount : churchCount;
  const canAddMore = !isEmpty && canCreate && !day.is_past && slotsUsed < maxPerDay;
  const createHref = `/${locale}/daily-challenges/create?date=${day.date}`;

  return (
    <div
      className={cn(
        "flex min-h-28 flex-col gap-1.5 border-b border-r p-2 text-left",
        isEmpty && !day.is_past && "bg-destructive/5",
        day.is_today && "ring-2 ring-inset ring-primary",
      )}
    >
      <div className="flex items-center justify-between gap-1">
        <span className={cn("text-sm font-medium tabular-nums", day.is_today ? "font-bold text-primary" : "text-muted-foreground")}>
          {dayNumber}
        </span>
        {!isEmpty && (
          <div className="flex flex-wrap justify-end gap-1">
            <Badge variant="outline" className="px-1.5 text-[10px]">
              {t("daily_challenges.calendar.questions_count", { count: day.questions.length })}
            </Badge>
            <Badge variant={hasChurch ? "default" : "secondary"} className="px-1.5 text-[10px]">
              {hasChurch ? t("daily_challenges.scope.church") : t("daily_challenges.scope.global")}
            </Badge>
          </div>
        )}
      </div>

      {day.questions.map((q) => (
        <Link
          key={q.id}
          href={`/${locale}/daily-challenges/${q.id}`}
          className={cn("line-clamp-2 text-xs leading-4 hover:underline", q.status === "draft" && "italic text-muted-foreground")}
        >
          {day.questions.length > 1 && <span className="font-semibold">{q.position}. </span>}
          {q.question}
        </Link>
      ))}

      {!isEmpty && (
        <span className="mt-auto text-[11px] text-muted-foreground">
          {day.is_past || day.is_today
            ? t("daily_challenges.calendar.answers", { count: answers })
            : t("daily_challenges.calendar.scheduled")}
        </span>
      )}

      {canAddMore && (
        <Link href={createHref} className="flex min-h-6 items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:underline">
          <Plus className="size-3" aria-hidden="true" />
          {t("daily_challenges.calendar.add_more")}
        </Link>
      )}

      {isEmpty && canCreate && !day.is_past && (
        <Link
          href={createHref}
          className="mt-auto flex min-h-7 items-center gap-1 text-xs font-medium text-destructive hover:underline"
        >
          <Plus className="size-3" aria-hidden="true" />
          {t("daily_challenges.calendar.add")}
        </Link>
      )}
    </div>
  );
}
