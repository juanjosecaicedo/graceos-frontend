"use client";

import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ChruchComboboxField from "@/components/church-field";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { useAnnualPlanningState } from "./useAnnualPlanningState";

interface Props {
  state: ReturnType<typeof useAnnualPlanningState>;
  lockedChurchId?: number;
}

export function PlanningControlBar({ state, lockedChurchId }: Props) {
  const { t } = useTranslation();

  return (
    <Card className="border border-border/80 bg-card/40 backdrop-blur-xs py-3 px-4 shadow-2xs">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => state.setSelectedYear(new Date().getFullYear())} className="text-xs h-8 px-3 font-medium">
            {t("planning.calendar.today")}
          </Button>
          <div className="flex items-center rounded-lg border border-border bg-background p-0.5">
            <Button variant="ghost" size="icon-sm" onClick={() => state.setSelectedYear((y) => y - 1)} className="size-7" title={t("planning.calendar.prev_year")}>
              <ChevronLeft className="size-4" />
            </Button>
            <span className="font-mono font-bold text-sm px-3 select-none">{state.selectedYear}</span>
            <Button variant="ghost" size="icon-sm" onClick={() => state.setSelectedYear((y) => y + 1)} className="size-7" title={t("planning.calendar.next_year")}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
          {state.isFetching && <span className="text-xs font-mono text-muted-foreground animate-pulse ml-2">{t("planning.calendar.updating")}</span>}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!lockedChurchId && (
            <div className="min-w-[200px]">
              <ChruchComboboxField type="openField" placeholder={t("planning.filters.church_placeholder")} asFilter value={state.churchId} onChange={state.setChurchId} enabledClearButton />
            </div>
          )}

          <Select value={state.statusFilter} onValueChange={state.setStatusFilter}>
            <SelectTrigger className="w-[155px] h-9 text-xs"><SelectValue placeholder={t("planning.filters.status_placeholder")} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("planning.filters.all_statuses")}</SelectItem>
              <SelectItem value="draft">{t("planning.filters.only_drafts")}</SelectItem>
              <SelectItem value="active">{t("planning.filters.only_active")}</SelectItem>
              <SelectItem value="conflicts">{t("planning.filters.only_conflicts")}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={state.categoryFilter} onValueChange={state.setCategoryFilter}>
            <SelectTrigger className="w-[145px] h-9 text-xs"><SelectValue placeholder={t("planning.filters.category_placeholder")} /></SelectTrigger>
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

          <Input placeholder={t("planning.filters.search_placeholder")} value={state.searchQuery} onChange={(e) => state.setSearchQuery(e.target.value)} className="w-[160px] h-9 text-xs" />
        </div>
      </div>
    </Card>
  );
}
