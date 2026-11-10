"use client";

import { useMemo, useState } from "react";
import { format, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { useEventPlanning } from "@/modules/events/hooks/useEvents";
import { useEventsMutations } from "@/modules/events/hooks/useEventsMutations";
import type { EventResource, EventPlanningFilters } from "@/modules/events/types";
import { useTranslation } from "@/context/i18n-context";

export function useAnnualPlanningState(initialChurchId?: number, lockedChurchId?: number) {
  const { locale } = useTranslation();
  const dateLocale = locale === "en" ? enUS : es;
  const currentYear = new Date().getFullYear();

  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [churchId, setChurchId] = useState<number | undefined>(lockedChurchId ?? initialChurchId);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("" );
  const [createDialogOpen, setCreateDialogOpen] = useState<boolean>(false);
  const [createDateRange, setCreateDateRange] = useState<{ start: Date; end: Date } | null>(null);
  const [publishDialogOpen, setPublishDialogOpen] = useState<boolean>(false);
  const [clearDraftsDialogOpen, setClearDraftsDialogOpen] = useState<boolean>(false);

  const { publishPlanning, clearPlanningDrafts } = useEventsMutations();

  const queryFilters: EventPlanningFilters = useMemo(() => ({
    year: selectedYear,
    church_id: lockedChurchId ?? churchId,
    status: statusFilter === "all" || statusFilter === "conflicts" ? undefined : statusFilter,
    only_conflicts: statusFilter === "conflicts" ? true : undefined,
    category: categoryFilter === "all" ? undefined : categoryFilter,
  }), [selectedYear, churchId, lockedChurchId, statusFilter, categoryFilter]);

  const { data: planningResponse, isFetching } = useEventPlanning(queryFilters);
  const planningData = planningResponse?.data;
  const events = useMemo(() => planningData?.events ?? [], [planningData?.events]);
  const summary = planningData?.summary ?? { total_events: 0, draft_events: 0, active_events: 0, completed_events: 0, conflicts_count: 0 };

  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return events;
    const q = searchQuery.toLowerCase();
    return events.filter((e) => e.attributes.title.toLowerCase().includes(q) || (e.attributes.location && e.attributes.location.toLowerCase().includes(q)));
  }, [events, searchQuery]);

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

  const monthsData = useMemo(() => Array.from({ length: 12 }, (_, monthIndex) => {
    const monthStart = new Date(selectedYear, monthIndex, 1);
    const days = eachDayOfInterval({ start: startOfWeek(monthStart, { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(monthStart), { weekStartsOn: 1 }) });
    return { monthIndex, date: monthStart, name: format(monthStart, "MMMM", { locale: dateLocale }), days };
  }), [selectedYear, dateLocale]);

  const handlePublishConfirm = async () => {
    const effectiveChurchId = lockedChurchId ?? churchId;
    if (effectiveChurchId) await publishPlanning.mutateAsync({ church_id: effectiveChurchId, year: selectedYear });
    setPublishDialogOpen(false);
  };

  const handleClearDraftsConfirm = async () => {
    const effectiveChurchId = lockedChurchId ?? churchId;
    if (effectiveChurchId) await clearPlanningDrafts.mutateAsync({ church_id: effectiveChurchId, year: selectedYear });
    setClearDraftsDialogOpen(false);
  };

  const openCreateDialog = (day?: Date) => {
    const base = day ? new Date(day) : new Date();
    const start = new Date(base.setHours(9, 0, 0, 0));
    const end = new Date(new Date(base).setHours(11, 0, 0, 0));
    setCreateDateRange({ start, end });
    setCreateDialogOpen(true);
  };

  const handleCellClick = (day: Date, dayEvents: EventResource[], canCreate: boolean) => {
    if (dayEvents.length === 0 && canCreate) openCreateDialog(day);
  };

  return {
    selectedYear, setSelectedYear, churchId, setChurchId, statusFilter, setStatusFilter,
    categoryFilter, setCategoryFilter, searchQuery, setSearchQuery, createDialogOpen, setCreateDialogOpen,
    createDateRange, setCreateDateRange, publishDialogOpen, setPublishDialogOpen, clearDraftsDialogOpen,
    setClearDraftsDialogOpen, isFetching, summary, eventsByDate, monthsData,
    handlePublishConfirm, handleClearDraftsConfirm, publishPlanning, clearPlanningDrafts,
    openCreateDialog, handleCellClick,
  };
}
