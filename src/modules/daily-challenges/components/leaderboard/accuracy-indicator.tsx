"use client";

import { useTranslation } from "@/context/i18n-context";

const RADIUS = 15;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function getColorClass(percentage: number) {
  if (percentage <= 30) return "text-red-600 dark:text-red-400";
  if (percentage < 70) return "text-amber-600 dark:text-amber-400";
  return "text-emerald-600 dark:text-emerald-400";
}

export function AccuracyIndicator({
  correctCount,
  answeredCount,
}: {
  correctCount: number;
  answeredCount: number;
}) {
  const { t } = useTranslation();
  const hasAnswers = answeredCount > 0;
  const percentage = hasAnswers
    ? Math.min(100, Math.max(0, Math.round((correctCount / answeredCount) * 100)))
    : 0;
  const colorClass = hasAnswers ? getColorClass(percentage) : "text-muted-foreground";
  const label = hasAnswers
    ? t("daily_challenges.leaderboard.accuracy_aria", { percentage })
    : t("daily_challenges.leaderboard.accuracy_no_answers");

  return (
    <div role="img" aria-label={label} className="relative flex h-9 w-9 items-center justify-center">
      <svg viewBox="0 0 36 36" aria-hidden="true" className={`h-9 w-9 -rotate-90 ${colorClass}`}>
        <circle cx="18" cy="18" r={RADIUS} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="3" />
        <circle
          cx="18"
          cy="18"
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - percentage / 100)}
          strokeLinecap="round"
          strokeWidth="3"
        />
      </svg>
      <span className={`absolute text-[10px] font-semibold tabular-nums ${colorClass}`}>
        {hasAnswers ? `${percentage}%` : "—"}
      </span>
    </div>
  );
}
