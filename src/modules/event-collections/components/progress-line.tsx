"use client";

import { useTranslation } from "@/context/i18n-context";
import type { CollectionAttributes } from "../types";
import { formatMoney } from "../utils/format";

/** Lo recaudado y, cuando hay meta, cuánto falta. */
export function ProgressLine({ collection, isLarge }: { collection: CollectionAttributes; isLarge?: boolean }) {
  const { t, locale } = useTranslation();
  const { collected_amount, total_amount, progress_percentage } = collection;

  return (
    <div className="flex flex-col gap-1.5">
      <p className="tabular-nums">
        <strong className={isLarge ? "text-xl font-bold" : "font-semibold"}>{formatMoney(collected_amount, locale)}</strong>{" "}
        <span className="text-muted-foreground">
          {total_amount ? t("eventCollections.money.of_goal", { amount: formatMoney(total_amount, locale) }) : t("eventCollections.money.collected")}
        </span>
      </p>
      {progress_percentage !== null && (
        <div role="img" aria-label={t("eventCollections.money.progress", { percent: Math.floor(progress_percentage) })} className={`overflow-hidden rounded-full bg-muted ${isLarge ? "h-2" : "h-1.5"}`}>
          <div className="h-full rounded-full bg-primary" style={{ width: `${progress_percentage}%` }} />
        </div>
      )}
    </div>
  );
}
