"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { CalendarDay } from "../../types";
import { ChallengeCalendarDay } from "./challenge-calendar-day";

interface Props {
  days?: CalendarDay[];
  isLoading: boolean;
  canCreate: boolean;
  maxPerDay: number;
  isSystem: boolean;
}

const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

/** Month grid starting on Monday. */
export function ChallengeCalendar({ days, isLoading, canCreate, maxPerDay, isSystem }: Props) {
  const { t } = useTranslation();

  if (isLoading || !days) {
    return <Skeleton className="h-[640px] w-full rounded-xl" />;
  }

  // getDay(): 0 = Sunday. Shift so Monday is the first column.
  const leading = (new Date(`${days[0].date}T12:00:00`).getDay() + 6) % 7;
  const trailing = (7 - ((leading + days.length) % 7)) % 7;

  return (
    <div className="overflow-x-auto rounded-xl border">
      <div className="min-w-[760px]">
        <div className="grid grid-cols-7 border-b bg-muted/40">
          {WEEKDAYS.map((d) => (
            <span key={d} className="px-3 py-2 text-xs font-medium text-muted-foreground">
              {t(`daily_challenges.calendar.weekdays.${d}`)}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {Array.from({ length: leading }).map((_, i) => (
            <div key={`lead-${i}`} className="border-b border-r bg-muted/20" aria-hidden="true" />
          ))}
          {days.map((day) => (
            <ChallengeCalendarDay key={day.date} day={day} canCreate={canCreate} maxPerDay={maxPerDay} isSystem={isSystem} />
          ))}
          {Array.from({ length: trailing }).map((_, i) => (
            <div key={`trail-${i}`} className="border-b border-r bg-muted/20" aria-hidden="true" />
          ))}
        </div>
      </div>
    </div>
  );
}
