"use client";

import { useTranslation } from "@/context/i18n-context";
import { useAttendanceTrend } from "../../hooks/useAttendanceQueries";
import { formatDay, formatDayMonth } from "../../utils/gatherings";
import { SidePanel } from "../side-panel";

const MAX_HEIGHT = 112;

/** Attendance of the last weeks of a service. Says nothing while there is none. */
export function TrendCard({ serviceId }: { serviceId?: number }) {
  const { t, locale } = useTranslation();
  const { data } = useAttendanceTrend(serviceId);
  const trend = data?.data;
  const highest = Math.max(0, ...(trend?.points.map(({ present }) => present ?? 0) ?? []));
  if (!trend || highest === 0) return null;

  const summary = trend.points
    .map(({ date, present }) => `${formatDayMonth(date, locale)}: ${present ?? t("attendances.trend.not_taken")}`)
    .join(", ");

  return (
    <SidePanel title={trend.service.name} description={t("attendances.trend.description")}>
      <div role="img" aria-label={summary} className="flex items-end gap-1.5">
        {trend.points.map(({ date, present }) => (
          <div key={date} className="flex min-w-0 flex-1 flex-col items-center gap-1 text-xs">
            <span className="font-semibold tabular-nums">{present ?? "–"}</span>
            {present === null ? (
              <span className="h-1 w-full max-w-6 border-t-2 border-dashed border-muted-foreground/60" />
            ) : (
              <span
                className="w-full max-w-6 rounded-t bg-primary dark:bg-green-500"
                style={{ height: Math.max(3, (present / highest) * MAX_HEIGHT) }}
              />
            )}
            <span className="text-center leading-tight text-muted-foreground">
              {formatDay(date, locale, { day: "numeric" })}<br />{formatDay(date, locale, { month: "short" })}
            </span>
          </div>
        ))}
      </div>
      {trend.points.some(({ present }) => present === null) && (
        <p className="text-xs text-muted-foreground">{t("attendances.trend.legend")}</p>
      )}
    </SidePanel>
  );
}
