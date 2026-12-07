"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  weekStart?: string;
  weekEnd?: string;
  isCurrent: boolean;
  onChange: (week: string | undefined) => void;
}

const shift = (date: string, days: number) => {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-CA");
};

/** Moves the league view one week back or forward. */
export function LeagueWeekNav({ weekStart, weekEnd, isCurrent, onChange }: Props) {
  const { t, locale } = useTranslation();
  const format = (date?: string) =>
    date ? new Date(`${date}T12:00:00`).toLocaleDateString(locale, { day: "numeric", month: "short" }) : "…";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline" size="icon" aria-label={t("daily_challenges.game.leagues.previous_week")}
        disabled={!weekStart} onClick={() => weekStart && onChange(shift(weekStart, -7))}
      >
        <ChevronLeft />
      </Button>
      <span className="min-w-40 text-center text-sm font-medium">
        {t("daily_challenges.game.leagues.week_range", { from: format(weekStart), to: format(weekEnd) })}
      </span>
      <Button
        variant="outline" size="icon" aria-label={t("daily_challenges.game.leagues.next_week")}
        disabled={!weekStart || isCurrent} onClick={() => weekStart && onChange(shift(weekStart, 7))}
      >
        <ChevronRight />
      </Button>
      {!isCurrent && (
        <Button variant="ghost" size="sm" onClick={() => onChange(undefined)}>
          {t("daily_challenges.game.leagues.this_week")}
        </Button>
      )}
    </div>
  );
}
