"use client";

import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/context/i18n-context";
import type { SpiritualTrackingAttributes } from "../../types";
import { formatPoints, hasRecords, MAX_PARTICIPATION, PARTICIPATION_CRITERIA } from "../../utils/criteria";

/** Every criterion, also the ones without records, so it is clear what is missing. */
export function ParticipationBreakdown({ attributes }: { attributes: SpiritualTrackingAttributes }) {
  const { t } = useTranslation();
  const { participation_score, spiritual_breakdown, daily_challenge_accuracy: accuracy } = attributes;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold">{t("spiritual_tracking_page.participation.title")}</h3>
        <p className="tabular-nums">
          <strong className="text-xl font-bold">{formatPoints(participation_score)}</strong>{" "}
          <span className="text-sm text-muted-foreground">{t("spiritual_tracking_page.participation.of", { max: MAX_PARTICIPATION })}</span>
        </p>
      </div>
      {PARTICIPATION_CRITERIA.map(({ key, max }) => {
        const points = spiritual_breakdown[key];
        const label = key === "daily_challenge" && accuracy !== null
          ? t("spiritual_tracking_page.breakdown.daily_challenge_accuracy", { accuracy })
          : t(`spiritual_tracking_page.breakdown.${key}`);
        return (
          <div key={key} className="flex flex-col gap-1.5 text-sm">
            <div className="flex justify-between gap-3">
              <span>{label}</span>
              {hasRecords(attributes, key)
                ? <span className="tabular-nums">{t("spiritual_tracking_page.participation.points", { points: formatPoints(points), max })}</span>
                : <span className="text-muted-foreground">{t("spiritual_tracking_page.participation.no_records")}</span>}
            </div>
            <Progress value={(points / max) * 100} aria-label={label} />
          </div>
        );
      })}
    </section>
  );
}
