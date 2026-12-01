"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { CourseSortOption } from "@/modules/schools-training/types";
import { LayoutGrid, List, Search } from "lucide-react";

interface CoursesToolbarProps {
  search: string;
  onSearchChange: (val: string) => void;
  selectedLevel: string;
  onLevelChange: (level: string) => void;
  levelCounts: { all: number; basic: number; intermediate: number; advanced: number };
  sortBy: CourseSortOption;
  onSortChange: (sort: CourseSortOption) => void;
  viewMode: "grid" | "table";
  onViewModeChange: (mode: "grid" | "table") => void;
}

export function CoursesToolbar({
  search, onSearchChange, selectedLevel, onLevelChange,
  levelCounts, sortBy, onSortChange, viewMode, onViewModeChange,
}: CoursesToolbarProps) {
  const { t } = useTranslation();
  const pills = [
    { key: "all", label: t("schools.filters.all"), count: levelCounts.all },
    { key: "basic", label: t("schools.levels.basic"), count: levelCounts.basic },
    { key: "intermediate", label: t("schools.levels.intermediate"), count: levelCounts.intermediate },
    { key: "advanced", label: t("schools.levels.advanced"), count: levelCounts.advanced },
  ];

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0">
        <div className="relative w-full sm:w-64 shrink-0">
          <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("schools.filters.search_course_or_instructor")}
            className="pl-9 h-9 rounded-xl bg-card border-border/80 text-xs"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {pills.map((pill) => {
            const active = selectedLevel === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => onLevelChange(pill.key)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? "bg-emerald-700 text-white border-emerald-700 shadow-xs dark:bg-emerald-600 dark:border-emerald-600"
                    : "bg-card text-foreground border-border/80 hover:bg-muted/60"
                }`}
              >
                <span>{pill.label}</span>
                <span className={`tabular-nums font-normal ${active ? "text-white/85" : "text-muted-foreground"}`}>
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{t("schools.filters.sort_by")}</span>
          <Select value={sortBy} onValueChange={(v) => onSortChange(v as CourseSortOption)}>
            <SelectTrigger className="h-9 w-[150px] rounded-xl text-xs bg-card border-border/80">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent" className="text-xs">{t("schools.filters.sort_recent")}</SelectItem>
              <SelectItem value="name" className="text-xs">{t("schools.filters.sort_name")}</SelectItem>
              <SelectItem value="students" className="text-xs">{t("schools.filters.sort_students")}</SelectItem>
              <SelectItem value="completion" className="text-xs">{t("schools.filters.sort_completion")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center rounded-xl border border-border/80 bg-card p-0.5">
          <Button variant="ghost" size="sm" onClick={() => onViewModeChange("grid")} aria-label={t("schools.view.grid")} className={`size-8 p-0 rounded-lg ${viewMode === "grid" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}`}><LayoutGrid className="size-4" /></Button>
          <Button variant="ghost" size="sm" onClick={() => onViewModeChange("table")} aria-label={t("schools.view.table")} className={`size-8 p-0 rounded-lg ${viewMode === "table" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}`}><List className="size-4" /></Button>
        </div>
      </div>
    </div>
  );
}
