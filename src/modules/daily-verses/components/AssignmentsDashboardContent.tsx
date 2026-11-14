"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useDailyVerseAssignments } from "../hooks/useDailyVerseAssignments";
import type { DailyVerseAssignmentStatus } from "../types";
import { AssignmentsCalendarView } from "./AssignmentsCalendarView";
import { AssignmentsListView } from "./AssignmentsListView";
import { AssignmentsFilterBar } from "./dashboard/AssignmentsFilterBar";
import { AssignmentsToolbar } from "./dashboard/AssignmentsToolbar";

export function AssignmentsDashboardContent() {
  const { t } = useTranslation();
  const { isSystem, hasPermission } = usePermissions();

  const canAssign = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.ASSIGN);
  const canReassign =
    isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.REASSIGN);
  const canStats = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.STATS);
  const canSettings =
    isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.SETTINGS);

  const now = new Date();
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [status, setStatus] = useState<string>("all");
  const [churchId, setChurchId] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const mm = String(month).padStart(2, "0");
  const lastDay = new Date(year, month, 0).getDate();

  const { data, isLoading } = useDailyVerseAssignments({
    status:
      status !== "all" ? (status as DailyVerseAssignmentStatus) : undefined,
    church_id: churchId !== "all" ? Number(churchId) : undefined,
    search: search.trim() || undefined,
    ...(viewMode === "calendar"
      ? {
          from_date: `${year}-${mm}-01`,
          to_date: `${year}-${mm}-${String(lastDay).padStart(2, "0")}`,
          per_page: 100,
        }
      : { page, per_page: 15 }),
  });

  const assignments = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-4">
      <AssignmentsToolbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        canStats={canStats}
        canSettings={canSettings}
        canAssign={canAssign}
      />

      <AssignmentsFilterBar
        search={search}
        status={status}
        churchId={churchId}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        onStatusChange={(val) => {
          setStatus(val);
          setPage(1);
        }}
        onChurchChange={(val) => {
          setChurchId(val);
          setPage(1);
        }}
        onClearFilters={() => {
          setSearch("");
          setStatus("all");
          setChurchId("all");
          setPage(1);
        }}
      />

      {viewMode === "calendar" ? (
        <AssignmentsCalendarView
          year={year}
          month={month}
          assignments={assignments}
          canAssign={canAssign}
          isLoading={isLoading}
          onChangeMonth={(y, m) => {
            setYear(y);
            setMonth(m);
          }}
        />
      ) : (
        <div className="space-y-3">
          <AssignmentsListView
            assignments={assignments}
            canAssign={canAssign}
            canReassign={canReassign}
            isLoading={isLoading}
          />
          {meta && meta.last_page > 1 && (
            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {t("common.previous")}
              </Button>
              <span className="text-xs tabular-nums text-muted-foreground">
                {meta.current_page} / {meta.last_page}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= meta.last_page}
                onClick={() => setPage((p) => p + 1)}
              >
                {t("common.next")}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
