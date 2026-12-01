"use client";

import { useTranslation } from "@/context/i18n-context";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { PlanningHeaderActions } from "./planning/PlanningHeaderActions";
import { PlanningStatsSummary } from "./planning/PlanningStatsSummary";
import { PlanningControlBar } from "./planning/PlanningControlBar";
import { PlanningMonthCard } from "./planning/PlanningMonthCard";
import { PlanningDialogsContainer } from "./planning/PlanningDialogsContainer";
import { useAnnualPlanningState } from "./planning/useAnnualPlanningState";

interface AnnualPlanningCalendarProps {
  initialChurchId?: number;
  lockedChurchId?: number;
  showHeaderTitle?: boolean;
}

const WEEKDAYS_ES = ["LU", "MA", "MI", "JU", "VI", "SA", "DO"];
const WEEKDAYS_EN = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

export function AnnualPlanningCalendar({
  initialChurchId,
  lockedChurchId,
  showHeaderTitle = true,
}: AnnualPlanningCalendarProps) {
  const { locale } = useTranslation();
  const weekdays = locale === "en" ? WEEKDAYS_EN : WEEKDAYS_ES;

  const { hasPermission } = usePermissions();
  const canCreate = hasPermission(PERMISSIONS.EVENTS.CREATE);
  const canEdit = hasPermission(PERMISSIONS.EVENTS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.EVENTS.DELETE);

  const state = useAnnualPlanningState(initialChurchId, lockedChurchId);

  return (
    <div className="space-y-6">
      <PlanningHeaderActions
        showHeaderTitle={showHeaderTitle}
        canCreate={canCreate}
        canEdit={canEdit}
        canDelete={canDelete}
        hasChurch={!!(lockedChurchId ?? state.churchId)}
        draftEventsCount={state.summary.draft_events}
        onNewEvent={() => state.openCreateDialog()}
        onOpenPublish={() => state.setPublishDialogOpen(true)}
        onOpenClearDrafts={() => state.setClearDraftsDialogOpen(true)}
      />

      <PlanningStatsSummary summary={state.summary} />

      <PlanningControlBar state={state} lockedChurchId={lockedChurchId} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {state.monthsData.map(({ monthIndex, name, days }) => (
          <PlanningMonthCard
            key={monthIndex}
            name={name}
            selectedYear={state.selectedYear}
            monthIndex={monthIndex}
            days={days}
            weekdays={weekdays}
            eventsByDate={state.eventsByDate}
            canCreate={canCreate}
            onCellClick={(day, dayEvents) => state.handleCellClick(day, dayEvents, canCreate)}
            onOpenCreateAtDate={state.openCreateDialog}
          />
        ))}
      </div>

      <PlanningDialogsContainer state={state} lockedChurchId={lockedChurchId} />
    </div>
  );
}
