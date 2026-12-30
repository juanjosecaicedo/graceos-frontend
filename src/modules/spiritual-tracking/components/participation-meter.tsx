"use client";

import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/context/i18n-context";
import { formatPoints, MAX_PARTICIPATION } from "../utils/criteria";

export function ParticipationMeter({ value }: { value: number }) {
  const { t } = useTranslation();
  const points = formatPoints(value);

  return (
    <div className="flex items-center gap-3">
      <Progress
        value={(value / MAX_PARTICIPATION) * 100}
        aria-label={t("spiritual_tracking_page.participation.meter", { points, max: MAX_PARTICIPATION })}
        className="min-w-16 flex-1"
      />
      <span className="w-14 text-right tabular-nums">
        <strong className="font-semibold">{points}</strong>
        <span className="text-muted-foreground">/{MAX_PARTICIPATION}</span>
      </span>
    </div>
  );
}
