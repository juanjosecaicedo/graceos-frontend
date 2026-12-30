"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { useGatherings } from "../../hooks/useAttendanceQueries";
import { groupByWeek, withoutLaterOnes } from "../../utils/gatherings";
import { LoadError } from "../load-error";
import { GatheringFilter } from "./gathering-filter";
import { GatheringWeek } from "./gathering-week";
import { StoppedCard } from "./stopped-card";
import { TrendCard } from "./trend-card";

const SCHEMA = { service_id: { type: "number" }, type: { type: "string", allowedValues: ["service", "event"] } } as const;

export function GatheringsTab() {
  const { t } = useTranslation();
  const { filters: { service_id, type }, setFilters } = useTableUrlState({ schema: SCHEMA });
  const { data, isError, isFetching, isPlaceholderData, hasNextPage, fetchNextPage, refetch } = useGatherings({
    service_id,
    type: type === "event" ? "event" : undefined,
  });
  const weeks = data ? groupByWeek(withoutLaterOnes(data.items)) : [];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
      <div className="flex flex-col gap-6">
        <GatheringFilter serviceId={service_id} isEvents={type === "event"} onChange={setFilters} />
        {isError && <LoadError message={t("attendances.gatherings.error")} onRetry={() => refetch()} />}
        {!data && !isError && <Skeleton className="h-96 rounded-xl" />}
        {data && (
          <div className="flex flex-col gap-6 aria-busy:opacity-60" aria-busy={isPlaceholderData}>
            {weeks.map((week) => <GatheringWeek key={week.monday} {...week} isCurrent={week.sunday === data.thisWeekEnd} />)}
            {weeks.length === 0 && (
              <p className="rounded-xl bg-card p-5 text-pretty text-muted-foreground ring-1 ring-foreground/10">
                {t(hasNextPage ? "attendances.gatherings.empty_recent" : "attendances.gatherings.empty")}
              </p>
            )}
            {hasNextPage && (
              <Button variant="outline" className="h-11 self-start sm:h-10" disabled={isFetching} onClick={() => fetchNextPage()}>
                {t("attendances.gatherings.more")}
              </Button>
            )}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-5">
        {type !== "event" && <TrendCard serviceId={service_id} />}
        <StoppedCard />
      </div>
    </div>
  );
}
