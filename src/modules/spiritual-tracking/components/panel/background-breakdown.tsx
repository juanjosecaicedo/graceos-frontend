"use client";

import { useTranslation } from "@/context/i18n-context";
import type { SpiritualBreakdown } from "../../types";
import { BACKGROUND_CRITERIA, formatPoints, POSITION_CRITERIA } from "../../utils/criteria";

export function BackgroundBreakdown({ breakdown }: { breakdown: SpiritualBreakdown }) {
  const { t } = useTranslation();
  const criteria = [...BACKGROUND_CRITERIA, ...POSITION_CRITERIA.filter(({ key }) => breakdown[key] > 0)];

  return (
    <section className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
      <h3 className="font-semibold">{t("spiritual_tracking_page.background.title")}</h3>
      <dl className="flex flex-col gap-2">
        {criteria.map(({ key, max }) => (
          <div key={key} className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{t(`spiritual_tracking_page.breakdown.${key}`)}</dt>
            <dd className="tabular-nums">
              {t("spiritual_tracking_page.participation.points", { points: formatPoints(breakdown[key]), max })}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
