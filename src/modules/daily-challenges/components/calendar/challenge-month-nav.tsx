"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  month: string;
  onChange: (month: string) => void;
}

export const currentMonth = () => new Date().toLocaleDateString("en-CA").slice(0, 7);

function shiftMonth(month: string, delta: number): string {
  const [year, m] = month.split("-").map(Number);
  const date = new Date(year, m - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function ChallengeMonthNav({ month, onChange }: Props) {
  const { t, locale } = useTranslation();
  const [year, m] = month.split("-").map(Number);
  const label = new Date(year, m - 1, 1).toLocaleDateString(locale, { month: "long", year: "numeric" });

  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="icon" onClick={() => onChange(shiftMonth(month, -1))} aria-label={t("daily_challenges.calendar.previous_month")}>
        <ChevronLeft />
      </Button>
      <span className="min-w-40 text-center font-semibold capitalize">{label}</span>
      <Button variant="outline" size="icon" onClick={() => onChange(shiftMonth(month, 1))} aria-label={t("daily_challenges.calendar.next_month")}>
        <ChevronRight />
      </Button>
      {month !== currentMonth() && (
        <Button variant="ghost" size="sm" onClick={() => onChange(currentMonth())}>
          {t("daily_challenges.calendar.today")}
        </Button>
      )}
    </div>
  );
}
