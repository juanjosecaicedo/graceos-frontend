"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  format,
  startOfYear,
  endOfYear,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addYears,
  subYears,
  setYear,
  parseISO,
} from "date-fns";
import { es, enUS } from "date-fns/locale";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Plus,
  CheckCircle2,
  Trash2,
  Clock,
  MapPin,
  ExternalLink,
  Sparkles,
  Layers,
  Filter,
} from "lucide-react";

import { useEventPlanning } from "@/modules/events/hooks/useEvents";
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations";
import {
  EventResource,
  EventPlanningFilters,
  EventStatus,
} from "@/modules/events/types";
import { useTranslation } from "@/context/i18n-context";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import ChruchComboboxField from "@/components/church-field";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import { PlanningCreateEventDialog } from "./PlanningCreateEventDialog";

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
  const { t, locale } = useTranslation();
  const dateLocale = locale === "en" ? enUS : es;
  const weekdays = locale === "en" ? WEEKDAYS_EN : WEEKDAYS_ES;

  const { hasPermission } = usePermissions();
  const canCreate = hasPermission(PERMISSIONS.EVENTS.CREATE);
  const canEdit = hasPermission(PERMISSIONS.EVENTS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.EVENTS.DELETE);

  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [churchId, setChurchId] = useState<number | undefined>(
    lockedChurchId ?? initialChurchId
  );
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Dialog States
  const [createDialogOpen, setCreateDialogOpen] = useState<boolean>(false);
  const [createDateRange, setCreateDateRange] = useState<{
    start: Date;
    end: Date;
  } | null>(null);
  const [publishDialogOpen, setPublishDialogOpen] = useState<boolean>(false);
  const [clearDraftsDialogOpen, setClearDraftsDialogOpen] = useState<boolean>(false);

  // Mutations
  const { publishPlanning, clearPlanningDrafts } = useEventsMutations();

  // Query Filters
  const queryFilters: EventPlanningFilters = useMemo(() => {
    return {
      year: selectedYear,
      church_id: lockedChurchId ?? churchId,
      status:
        statusFilter === "all" || statusFilter === "conflicts"
          ? undefined
          : statusFilter,
      only_conflicts: statusFilter === "conflicts" ? true : undefined,
      category: categoryFilter === "all" ? undefined : categoryFilter,
    };
  }, [selectedYear, churchId, lockedChurchId, statusFilter, categoryFilter]);

  const { data: planningResponse, isLoading, isFetching } = useEventPlanning(queryFilters);
  const planningData = planningResponse?.data;
  const events = planningData?.events ?? [];
  const summary = planningData?.summary ?? {
    total_events: 0,
    draft_events: 0,
    active_events: 0,
    completed_events: 0,
    conflicts_count: 0,
  };

  // Filter events client-side by search query if present
  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return events;
    const q = searchQuery.toLowerCase();
    return events.filter((e) =>
      e.attributes.title.toLowerCase().includes(q) ||
      (e.attributes.location && e.attributes.location.toLowerCase().includes(q))
    );
  }, [events, searchQuery]);

  // Map events to date strings (YYYY-MM-DD) for fast calendar cell lookup
  const eventsByDate = useMemo(() => {
    const map = new Map<string, EventResource[]>();
    for (const event of filteredEvents) {
      if (!event.attributes.start_date) continue;
      const dateKey = event.attributes.start_date.substring(0, 10);
      const existing = map.get(dateKey) ?? [];
      existing.push(event);
      map.set(dateKey, existing);
    }
    return map;
  }, [filteredEvents]);

  // Build the 12 months data
  const monthsData = useMemo(() => {
    return Array.from({ length: 12 }, (_, monthIndex) => {
      const monthStart = new Date(selectedYear, monthIndex, 1);
      const monthEnd = endOfMonth(monthStart);
      const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
      const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

      const days = eachDayOfInterval({
        start: calendarStart,
        end: calendarEnd,
      });

      return {
        monthIndex,
        date: monthStart,
        name: format(monthStart, "MMMM", { locale: dateLocale }),
        days,
      };
    });
  }, [selectedYear, dateLocale]);

  // Handlers
  const handlePrevYear = () => setSelectedYear((y) => y - 1);
  const handleNextYear = () => setSelectedYear((y) => y + 1);
  const handleToday = () => setSelectedYear(currentYear);

  const handleCellClick = (day: Date, dayEvents: EventResource[]) => {
    if (dayEvents.length === 0 && canCreate) {
      const start = new Date(day);
      start.setHours(9, 0, 0, 0);
      const end = new Date(day);
      end.setHours(11, 0, 0, 0);
      setCreateDateRange({ start, end });
      setCreateDialogOpen(true);
    }
  };

  const handleOpenCreateAtDate = (day: Date) => {
    if (!canCreate) return;
    const start = new Date(day);
    start.setHours(9, 0, 0, 0);
    const end = new Date(day);
    end.setHours(11, 0, 0, 0);
    setCreateDateRange({ start, end });
    setCreateDialogOpen(true);
  };

  const handlePublishConfirm = async () => {
    const effectiveChurchId = lockedChurchId ?? churchId;
    if (!effectiveChurchId) return;
    await publishPlanning.mutateAsync({
      church_id: effectiveChurchId,
      year: selectedYear,
    });
    setPublishDialogOpen(false);
  };

  const handleClearDraftsConfirm = async () => {
    const effectiveChurchId = lockedChurchId ?? churchId;
    if (!effectiveChurchId) return;
    await clearPlanningDrafts.mutateAsync({
      church_id: effectiveChurchId,
      year: selectedYear,
    });
    setClearDraftsDialogOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Planning Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {showHeaderTitle && (
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <CalendarIcon className="size-6 text-primary" />
              <span>{t("planning.title")}</span>
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {t("planning.description")}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          {canCreate && (
            <Button
              onClick={() => {
                const now = new Date();
                setCreateDateRange({ start: now, end: new Date(now.getTime() + 2 * 3600000) });
                setCreateDialogOpen(true);
              }}
              className="gap-1.5 shadow-sm"
            >
              <Plus className="size-4" />
              <span>{t("planning.actions.new_event")}</span>
            </Button>
          )}

          {canEdit && (lockedChurchId ?? churchId) && summary.draft_events > 0 && (
            <Button
              variant="outline"
              onClick={() => setPublishDialogOpen(true)}
              className="gap-1.5 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
            >
              <CheckCircle2 className="size-4" />
              <span>{t("planning.actions.publish_drafts", { count: summary.draft_events })}</span>
            </Button>
          )}

          {canDelete && (lockedChurchId ?? churchId) && summary.draft_events > 0 && (
            <Button
              variant="outline"
              onClick={() => setClearDraftsDialogOpen(true)}
              className="gap-1.5 text-rose-600 dark:text-rose-400 border-rose-500/30 hover:bg-rose-500/10"
            >
              <Trash2 className="size-4" />
              <span>{t("planning.actions.clear_drafts")}</span>
            </Button>
          )}
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-3.5 rounded-xl border border-border/80 bg-card/60 backdrop-blur-xs flex flex-col gap-1 shadow-2xs">
          <span className="text-[11px] font-mono font-medium text-muted-foreground uppercase tracking-wider">
            {t("planning.kpi.total_events")}
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-foreground">
              {summary.total_events}
            </span>
            <Layers className="size-4 text-muted-foreground/60" />
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/5 flex flex-col gap-1 shadow-2xs">
          <span className="text-[11px] font-mono font-medium text-amber-600 dark:text-amber-400 uppercase tracking-wider">
            {t("planning.kpi.draft_events")}
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400">
              {summary.draft_events}
            </span>
            <Sparkles className="size-4 text-amber-500" />
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-blue-500/30 bg-blue-500/5 flex flex-col gap-1 shadow-2xs">
          <span className="text-[11px] font-mono font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider">
            {t("planning.kpi.active_events")}
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">
              {summary.active_events}
            </span>
            <CheckCircle2 className="size-4 text-blue-500" />
          </div>
        </div>

        <div
          className={cn(
            "p-3.5 rounded-xl border flex flex-col gap-1 shadow-2xs transition-colors",
            summary.conflicts_count > 0
              ? "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400"
              : "border-border/80 bg-card/60 text-muted-foreground"
          )}
        >
          <span className="text-[11px] font-mono font-medium uppercase tracking-wider flex items-center gap-1.5">
            {summary.conflicts_count > 0 && <AlertTriangle className="size-3.5 animate-pulse" />}
            {t("planning.kpi.conflicts")}
          </span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold font-mono">
              {summary.conflicts_count}
            </span>
            {summary.conflicts_count > 0 ? (
              <Badge variant="destructive" className="text-[10px] px-1.5 py-0 uppercase">
                {t("planning.kpi.alert")}
              </Badge>
            ) : (
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-medium">
                {t("planning.kpi.no_conflicts")}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Control Bar: Year Navigation, Church Selector & Filters */}
      <Card className="border border-border/80 bg-card/40 backdrop-blur-xs py-3 px-4 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Year Nav + Today */}
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleToday}
              className="text-xs h-8 px-3 font-medium"
            >
              {t("planning.calendar.today")}
            </Button>

            <div className="flex items-center rounded-lg border border-border bg-background p-0.5">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handlePrevYear}
                className="size-7"
                title={t("planning.calendar.prev_year")}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="font-mono font-bold text-sm px-3 select-none">
                {selectedYear}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={handleNextYear}
                className="size-7"
                title={t("planning.calendar.next_year")}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>

            {isFetching && (
              <span className="text-xs font-mono text-muted-foreground animate-pulse ml-2">
                {t("planning.calendar.updating")}
              </span>
            )}
          </div>

          {/* Sede (Church) Selector & Filter Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {!lockedChurchId && (
              <div className="min-w-[200px]">
                <ChruchComboboxField
                  type="openField"
                  placeholder={t("planning.filters.church_placeholder")}
                  value={churchId}
                  onChange={(val) => setChurchId(val)}
                  enabledClearButton
                />
              </div>
            )}

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[155px] h-9 text-xs">
                <SelectValue placeholder={t("planning.filters.status_placeholder")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("planning.filters.all_statuses")}</SelectItem>
                <SelectItem value="draft">{t("planning.filters.only_drafts")}</SelectItem>
                <SelectItem value="active">{t("planning.filters.only_active")}</SelectItem>
                <SelectItem value="conflicts">{t("planning.filters.only_conflicts")}</SelectItem>
              </SelectContent>
            </Select>

            {/* Category Filter */}
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[145px] h-9 text-xs">
                <SelectValue placeholder={t("planning.filters.category_placeholder")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("planning.filters.all_categories")}</SelectItem>
                <SelectItem value="culto">{t("events.categories.culto")}</SelectItem>
                <SelectItem value="conferencia">{t("events.categories.conferencia")}</SelectItem>
                <SelectItem value="retiro">{t("events.categories.retiro")}</SelectItem>
                <SelectItem value="reunión">{t("events.categories.reunion")}</SelectItem>
                <SelectItem value="evento_especial">{t("events.categories.evento_especial")}</SelectItem>
                <SelectItem value="taller">{t("events.categories.taller")}</SelectItem>
              </SelectContent>
            </Select>

            {/* Search Input */}
            <Input
              placeholder={t("planning.filters.search_placeholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-[160px] h-9 text-xs"
            />
          </div>
        </div>
      </Card>

      {/* 12-Month Calendar Grid (Matching Reference Screenshot) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {monthsData.map(({ monthIndex, name, days }) => {
          return (
            <Card
              key={monthIndex}
              className="border border-border/80 bg-card rounded-2xl p-4 shadow-2xs hover:shadow-xs transition-shadow flex flex-col"
            >
              {/* Month Header */}
              <div className="mb-3 px-1 flex items-center justify-between">
                <h3 className="font-semibold text-sm capitalize text-foreground tracking-tight">
                  {name}
                </h3>
                <span className="text-[11px] font-mono text-muted-foreground/70">
                  {selectedYear}
                </span>
              </div>

              {/* Weekday Row */}
              <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
                {weekdays.map((dayLabel, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider py-0.5"
                  >
                    {dayLabel}
                  </span>
                ))}
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-1 flex-1">
                {days.map((day, dayIndex) => {
                  const dateStr = format(day, "yyyy-MM-dd");
                  const dayEvents = eventsByDate.get(dateStr) ?? [];
                  const isCurrentMonth = isSameMonth(day, new Date(selectedYear, monthIndex, 1));
                  const isCurrentDay = isToday(day);
                  const hasConflict = dayEvents.some((e) => e.attributes.has_conflict);
                  const hasDraft = dayEvents.some((e) => e.attributes.status === "draft");

                  if (dayEvents.length > 0) {
                    return (
                      <Popover key={dayIndex}>
                        <PopoverTrigger asChild>
                          <button
                            type="button"
                            className={cn(
                              "relative aspect-square flex items-center justify-center rounded-lg text-xs font-medium transition-all group focus:outline-none focus:ring-1 focus:ring-primary",
                              !isCurrentMonth && "text-muted-foreground/30",
                              // Conflict styling (High priority alert)
                              hasConflict &&
                                "bg-rose-500/15 border-2 border-rose-500 text-rose-700 dark:text-rose-400 font-bold shadow-xs animate-pulse",
                              // Normal Event styling with pills/borders
                              !hasConflict && hasDraft &&
                                "bg-amber-500/10 border-2 border-amber-500/60 text-amber-700 dark:text-amber-400 font-semibold",
                              !hasConflict && !hasDraft &&
                                "bg-purple-500/10 border-2 border-purple-500/60 text-purple-700 dark:text-purple-300 font-semibold",
                              isCurrentDay && !hasConflict && "ring-1 ring-primary"
                            )}
                          >
                            <span>{format(day, "d")}</span>

                            {/* Small indicator dot or clash alert badge */}
                            {hasConflict ? (
                              <span className="absolute -top-1 -right-1 size-2 rounded-full bg-rose-500 ring-2 ring-background" />
                            ) : (
                              <span
                                className={cn(
                                  "absolute bottom-0.5 size-1 rounded-full",
                                  hasDraft ? "bg-amber-500" : "bg-purple-500"
                                )}
                              />
                            )}
                          </button>
                        </PopoverTrigger>

                        {/* Interactive Event Popover (Card Design matching July/Sept in image) */}
                        <PopoverContent
                          side="top"
                          align="center"
                          className="w-72 p-3.5 rounded-xl border border-border bg-card shadow-lg flex flex-col gap-2.5 z-50"
                        >
                          <div className="flex items-center justify-between pb-1.5 border-b border-border/80">
                            <span className="font-semibold text-xs text-foreground">
                              {format(day, locale === "en" ? "EEEE, MMMM d" : "EEEE, d 'de' MMMM", { locale: dateLocale })}
                            </span>
                            <Badge
                              variant={hasConflict ? "destructive" : "secondary"}
                              className="text-[10px] font-mono px-1.5 py-0"
                            >
                              {dayEvents.length} {dayEvents.length === 1 ? t("planning.popover.event") : t("planning.popover.events")}
                            </Badge>
                          </div>

                          <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                            {dayEvents.map((evt) => {
                              const attrs = evt.attributes;
                              const isEvtConflict = attrs.has_conflict;
                              const isDraft = attrs.status === "draft";
                              const timeStart = attrs.start_date
                                ? format(parseISO(attrs.start_date), "HH:mm")
                                : "--:--";
                              const timeEnd = attrs.end_date
                                ? format(parseISO(attrs.end_date), "HH:mm")
                                : "";

                              return (
                                <div
                                  key={evt.id}
                                  className={cn(
                                    "p-2.5 rounded-lg border text-xs flex flex-col gap-1.5 transition-colors",
                                    isEvtConflict
                                      ? "border-rose-500/40 bg-rose-500/10 text-rose-950 dark:text-rose-200"
                                      : isDraft
                                      ? "border-amber-500/30 bg-amber-500/5 text-foreground"
                                      : "border-purple-500/30 bg-purple-500/5 text-foreground"
                                  )}
                                >
                                  {/* Time Pill + Status Badge */}
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="font-mono font-bold text-[11px] bg-background/80 px-1.5 py-0.5 rounded border border-border/60">
                                      {timeStart} {timeEnd && `- ${timeEnd}`}
                                    </span>
                                    <Badge
                                      variant="outline"
                                      className={cn(
                                        "text-[9px] font-mono px-1 py-0 uppercase",
                                        isDraft
                                          ? "text-amber-600 border-amber-500/40"
                                          : "text-blue-600 border-blue-500/40"
                                      )}
                                    >
                                      {isDraft ? t("events.statuses.draft_label") : attrs.status}
                                    </Badge>
                                  </div>

                                  {/* Title */}
                                  <span className="font-semibold text-foreground text-xs leading-snug">
                                    {attrs.title}
                                  </span>

                                  {/* Location if any */}
                                  {attrs.location && (
                                    <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                      <MapPin className="size-3 shrink-0" />
                                      <span className="truncate">{attrs.location}</span>
                                    </div>
                                  )}

                                  {/* Clash Warning Callout if this event collides */}
                                  {isEvtConflict && attrs.conflicts_with && attrs.conflicts_with.length > 0 && (
                                    <div className="mt-1 p-1.5 rounded-md bg-rose-500/15 border border-rose-500/30 flex items-start gap-1.5 text-[10px] text-rose-700 dark:text-rose-300">
                                      <AlertTriangle className="size-3 shrink-0 mt-0.5 text-rose-600" />
                                      <div className="flex flex-col">
                                        <span className="font-bold">{t("planning.popover.conflict_detected")}</span>
                                        {attrs.conflicts_with.map((conflict, cIdx) => (
                                          <span key={cIdx} className="truncate">
                                            {t("planning.popover.conflict_with", { title: conflict.title })}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  {/* View / Edit Link */}
                                  <div className="pt-1 flex items-center justify-end">
                                    <Link
                                      href={`/events/${evt.id}`}
                                      className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                                    >
                                      <span>{t("planning.popover.view_details")}</span>
                                      <ExternalLink className="size-3" />
                                    </Link>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Quick Add Another Event on Same Day */}
                          {canCreate && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenCreateAtDate(day)}
                              className="w-full text-xs h-7 text-muted-foreground hover:text-foreground mt-1"
                            >
                              <Plus className="size-3 mr-1" />
                              <span>{t("planning.popover.add_event_day")}</span>
                            </Button>
                          )}
                        </PopoverContent>
                      </Popover>
                    );
                  }

                  // Empty Day Cell
                  return (
                    <button
                      key={dayIndex}
                      type="button"
                      onClick={() => handleCellClick(day, dayEvents)}
                      className={cn(
                        "aspect-square flex items-center justify-center rounded-lg text-xs font-normal transition-colors hover:bg-muted/50 focus:outline-none",
                        !isCurrentMonth ? "text-muted-foreground/30" : "text-foreground",
                        isCurrentDay && "font-bold text-primary ring-1 ring-primary/40 bg-primary/5"
                      )}
                      title={canCreate ? t("planning.popover.click_to_schedule") : undefined}
                    >
                      {format(day, "d")}
                    </button>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Dialog for Quick Event Planning / Creation */}
      <PlanningCreateEventDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        defaultStart={createDateRange?.start ?? null}
        defaultEnd={createDateRange?.end ?? null}
        defaultChurchId={lockedChurchId ?? churchId}
      />

      {/* Confirmation Dialog: Publish Drafts */}
      <Dialog open={publishDialogOpen} onOpenChange={setPublishDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("planning.dialogs.publish_title")}</DialogTitle>
            <DialogDescription>
              {t("planning.dialogs.publish_desc", { year: selectedYear })}
            </DialogDescription>
          </DialogHeader>
          <div className="py-2 text-xs font-mono text-muted-foreground">
            {t("planning.dialogs.publish_total")} <strong className="text-foreground">{summary.draft_events}</strong>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPublishDialogOpen(false)}>
              {t("planning.dialogs.cancel")}
            </Button>
            <Button
              onClick={handlePublishConfirm}
              disabled={publishPlanning.isPending}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              {publishPlanning.isPending
                ? t("planning.dialogs.publish_loading")
                : t("planning.dialogs.publish_confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog: Clear Drafts */}
      <Dialog open={clearDraftsDialogOpen} onOpenChange={setClearDraftsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-rose-600 dark:text-rose-400">
              {t("planning.dialogs.clear_title")}
            </DialogTitle>
            <DialogDescription>
              {t("planning.dialogs.clear_desc", {
                count: summary.draft_events,
                year: selectedYear,
              })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClearDraftsDialogOpen(false)}>
              {t("planning.dialogs.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={handleClearDraftsConfirm}
              disabled={clearPlanningDrafts.isPending}
            >
              {clearPlanningDrafts.isPending
                ? t("planning.dialogs.clear_loading")
                : t("planning.dialogs.clear_confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
