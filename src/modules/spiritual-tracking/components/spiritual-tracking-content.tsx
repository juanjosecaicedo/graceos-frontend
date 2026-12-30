"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useIsMobile } from "@/hooks/use-mobile";
import { useSpiritualTrackingState } from "../hooks/useSpiritualTrackingState";
import { AttendanceNotice } from "./attendance-notice";
import { LevelDistribution } from "./level-distribution";
import { MemberPanel } from "./panel/member-panel";
import { TrackingQueues } from "./tracking-queues";
import { TrackingSortSelect } from "./tracking-sort-select";
import { TrackingTable } from "./tracking-table";

/** Below this width the member opens in a sheet instead of beside the list. */
const SIDE_PANEL_BREAKPOINT = 1280;

export function SpiritualTrackingContent() {
  const { t } = useTranslation();
  const state = useSpiritualTrackingState();
  const usesSheet = useIsMobile(SIDE_PANEL_BREAKPOINT);
  const [selectedId, setSelectedId] = useState<string>();

  const { members, summary } = state;
  const selected = useMemo(
    () => members.find(({ id }) => id === selectedId) ?? (usesSheet ? undefined : members[0]),
    [members, selectedId, usesSheet],
  );

  if (state.isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="font-medium">{t("spiritual_tracking_page.error.title")}</p>
        <Button variant="outline" onClick={() => state.refetch()}>{t("spiritual_tracking_page.error.retry")}</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {summary ? (
        <>
          <AttendanceNotice summary={summary} />
          <LevelDistribution summary={summary} value={state.level} onToggle={state.toggleLevel} />
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <TrackingQueues summary={summary} value={state.activeQueue} onChange={state.setQueue} />
            <TrackingSortSelect {...state.urlState} onChange={state.urlState.setSort} />
          </div>
        </>
      ) : (
        <Skeleton className="h-44 w-full rounded-xl" />
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <TrackingTable state={state} selectedId={selected?.id} onSelect={({ id }) => setSelectedId(id)} />
        {!usesSheet && selected && (
          <Card className="sticky top-20 max-h-[calc(100svh-6rem)] overflow-y-auto">
            <CardContent><MemberPanel member={selected} /></CardContent>
          </Card>
        )}
      </div>

      <Sheet open={usesSheet && Boolean(selected)} onOpenChange={(open) => !open && setSelectedId(undefined)}>
        <SheetContent aria-describedby={undefined} className="overflow-y-auto data-[side=right]:w-full">
          <SheetHeader><SheetTitle>{t("spiritual_tracking_page.panel_title")}</SheetTitle></SheetHeader>
          <div className="px-4 pb-6">{selected && <MemberPanel member={selected} />}</div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
