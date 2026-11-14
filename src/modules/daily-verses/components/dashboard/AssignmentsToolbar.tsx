"use client";

import Link from "next/link";
import { BarChart3, CalendarDays, List, Plus, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";

interface AssignmentsToolbarProps {
  viewMode: "calendar" | "list";
  onViewModeChange: (mode: "calendar" | "list") => void;
  canStats: boolean;
  canSettings: boolean;
  canAssign: boolean;
}

export function AssignmentsToolbar({
  viewMode,
  onViewModeChange,
  canStats,
  canSettings,
  canAssign,
}: AssignmentsToolbarProps) {
  const { t, locale } = useTranslation();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="inline-flex items-center rounded-lg border bg-muted/40 p-1">
        <Button
          type="button"
          size="sm"
          variant={viewMode === "calendar" ? "default" : "ghost"}
          className={cn("h-8 px-3", viewMode !== "calendar" && "text-muted-foreground")}
          onClick={() => onViewModeChange("calendar")}
        >
          <CalendarDays className="mr-1.5 size-4" aria-hidden="true" />
          {t("daily_verse.views.calendar")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant={viewMode === "list" ? "default" : "ghost"}
          className={cn("h-8 px-3", viewMode !== "list" && "text-muted-foreground")}
          onClick={() => onViewModeChange("list")}
        >
          <List className="mr-1.5 size-4" aria-hidden="true" />
          {t("daily_verse.views.list")}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {canStats && (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/${locale}/platform/daily-verses/stats`}>
              <BarChart3 className="mr-1.5 size-4" aria-hidden="true" />
              {t("daily_verse.nav.stats")}
            </Link>
          </Button>
        )}
        {canSettings && (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/${locale}/platform/daily-verses/settings`}>
              <Settings className="mr-1.5 size-4" aria-hidden="true" />
              {t("daily_verse.nav.settings")}
            </Link>
          </Button>
        )}
        {canAssign && (
          <Button size="sm" asChild>
            <Link href={`/${locale}/platform/daily-verses/create`}>
              <Plus className="mr-1.5 size-4" aria-hidden="true" />
              {t("daily_verse.actions.new_assignment")}
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
