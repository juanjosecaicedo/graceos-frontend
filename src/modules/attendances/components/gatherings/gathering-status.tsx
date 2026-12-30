"use client";

import { useTranslation } from "@/context/i18n-context";
import type { Gathering } from "../../types/gatherings";
import { formatTime } from "../../utils/gatherings";

const WARNING = "text-amber-800 dark:text-amber-200";

/** Whether attendance was taken, with how many came, or why not. */
export function GatheringStatusText({ gathering }: { gathering: Gathering }) {
  const { t, locale } = useTranslation();
  const { status, start_time, reason, off_schedule } = gathering;

  if (status === "taken") {
    return (
      <>
        <GatheringTotal gathering={gathering} />
        {off_schedule && <p className={WARNING}>{t("attendances.gatherings.off_schedule")}</p>}
      </>
    );
  }
  if (status === "missing") return <p className={`font-medium ${WARNING}`}>{t("attendances.gatherings.missing")}</p>;
  if (status === "cancelled") {
    return <p className="text-muted-foreground">{reason ? t("attendances.gatherings.cancelled_reason", { reason }) : t("attendances.gatherings.cancelled")}</p>;
  }
  return <p className="text-muted-foreground">{t(`attendances.gatherings.${status}`, { time: formatTime(start_time, locale) })}</p>;
}

function GatheringTotal({ gathering: { members, visitors, expected } }: { gathering: Gathering }) {
  const { t } = useTranslation();
  const visitorsText = visitors > 0 && t(visitors === 1 ? "attendances.gatherings.visitors_one" : "attendances.gatherings.visitors_many", { count: visitors });

  if (!expected) {
    const total = members + visitors;
    return <p className="tabular-nums">{t(total === 1 ? "attendances.gatherings.total_one" : "attendances.gatherings.total_many", { count: total })}</p>;
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <div aria-hidden="true" className="hidden h-1.5 w-40 overflow-hidden rounded-full bg-muted sm:block">
        <div className="h-full rounded-full bg-primary dark:bg-green-500" style={{ width: `${(members / expected) * 100}%` }} />
      </div>
      <p className="tabular-nums">
        <span className="font-semibold">{members}</span>{" "}
        <span className="text-muted-foreground">{t("attendances.gatherings.of_members", { total: expected })}</span>
        {visitorsText && <span className="text-muted-foreground"> · {visitorsText}</span>}
      </p>
    </div>
  );
}
