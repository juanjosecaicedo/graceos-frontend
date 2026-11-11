"use client";

import Link from "next/link";
import { useState } from "react";
import { BarChart3, CalendarDays, List, Plus, Search, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePermissions } from "@/components/auth/permission-guard";
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useDailyVerseAssignments } from "../hooks/useDailyVerseAssignments";
import type { DailyVerseAssignmentStatus } from "../types";
import { AssignmentsCalendarView } from "./AssignmentsCalendarView";
import { AssignmentsListView } from "./AssignmentsListView";

const STATUSES: DailyVerseAssignmentStatus[] = [
  "scheduled",
  "notified",
  "accepted",
  "submitted",
  "approved",
  "changes_requested",
  "published",
  "rejected",
  "expired",
  "reassigned",
  "cancelled",
];

export function AssignmentsDashboardContent() {
  const { t, locale } = useTranslation();
  const { isSystem, hasPermission } = usePermissions();

  const canAssign = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.ASSIGN);
  const canReassign = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.REASSIGN);
  const canStats = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.STATS);
  const canSettings = isSystem || hasPermission(PERMISSIONS.DAILY_VERSES.SETTINGS);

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

  const { data: churchesData } = useChurches({ perPage: 200 });
  const churches = churchesData?.data ?? [];

  const { data, isLoading } = useDailyVerseAssignments({
    status: status !== "all" ? (status as DailyVerseAssignmentStatus) : undefined,
    church_id: churchId !== "all" ? Number(churchId) : undefined,
    search: search.trim() || undefined,
    ...(viewMode === "calendar"
      ? {
          from_date: `${year}-${mm}-01`,
          to_date: `${year}-${mm}-${String(lastDay).padStart(2, "0")}`,
          perPage: 100,
        }
      : { page, perPage: 15 }),
  });

  const assignments = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={viewMode === "calendar" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("calendar")}
          >
            <CalendarDays className="size-4 mr-1.5" />
            {t("daily_verse.views.calendar")}
          </Button>
          <Button
            type="button"
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("list")}
          >
            <List className="size-4 mr-1.5" />
            {t("daily_verse.views.list")}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canStats && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/${locale}/platform/daily-verses/stats`}>
                <BarChart3 className="size-4 mr-1.5" />
                {t("daily_verse.nav.stats")}
              </Link>
            </Button>
          )}
          {canSettings && (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/${locale}/platform/daily-verses/settings`}>
                <Settings className="size-4 mr-1.5" />
                {t("daily_verse.nav.settings")}
              </Link>
            </Button>
          )}
          {canAssign && (
            <Button size="sm" asChild>
              <Link href={`/${locale}/platform/daily-verses/create`}>
                <Plus className="size-4 mr-1.5" />
                {t("daily_verse.actions.new_assignment")}
              </Link>
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="size-4 text-muted-foreground absolute left-3 top-2.5" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t("daily_verse.filters.search")}
              className="pl-9"
            />
          </div>

          <Select
            value={status}
            onValueChange={(val) => {
              setStatus(val);
              setPage(1);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("daily_verse.filters.all_statuses")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("daily_verse.filters.all_statuses")}</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {t(`daily_verse.statuses.${s}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={churchId}
            onValueChange={(val) => {
              setChurchId(val);
              setPage(1);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("daily_verse.member_picker.all_churches")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {t("daily_verse.member_picker.all_churches")}
              </SelectItem>
              {churches.map((church) => (
                <SelectItem key={church.id} value={String(church.id)}>
                  {church.attributes.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {viewMode === "calendar" ? (
        <AssignmentsCalendarView
          year={year}
          month={month}
          assignments={assignments}
          canAssign={canAssign}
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
              <span className="text-xs text-muted-foreground">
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
