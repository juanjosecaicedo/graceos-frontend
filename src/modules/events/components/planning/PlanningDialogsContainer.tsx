"use client";

import { PlanningCreateEventDialog } from "../PlanningCreateEventDialog";
import { PlanningConfirmDialogs } from "./PlanningConfirmDialogs";
import type { useAnnualPlanningState } from "./useAnnualPlanningState";

interface Props {
  state: ReturnType<typeof useAnnualPlanningState>;
  lockedChurchId?: number;
}

export function PlanningDialogsContainer({ state, lockedChurchId }: Props) {
  return (
    <>
      <PlanningCreateEventDialog
        open={state.createDialogOpen}
        onOpenChange={state.setCreateDialogOpen}
        defaultStart={state.createDateRange?.start ?? null}
        defaultEnd={state.createDateRange?.end ?? null}
        defaultChurchId={lockedChurchId ?? state.churchId}
      />

      <PlanningConfirmDialogs
        publishDialogOpen={state.publishDialogOpen}
        onPublishOpenChange={state.setPublishDialogOpen}
        clearDraftsDialogOpen={state.clearDraftsDialogOpen}
        onClearDraftsOpenChange={state.setClearDraftsDialogOpen}
        selectedYear={state.selectedYear}
        draftEventsCount={state.summary.draft_events}
        onPublishConfirm={state.handlePublishConfirm}
        onClearDraftsConfirm={state.handleClearDraftsConfirm}
        isPublishPending={state.publishPlanning.isPending}
        isClearDraftsPending={state.clearPlanningDrafts.isPending}
      />
    </>
  );
}
