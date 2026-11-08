"use client";

import React from "react";
import { Progress } from "@/components/ui/progress";
import { Users, Clock } from "lucide-react";
import { VolunteerOpportunityAttributes } from "../types";
import { cn } from "@/lib/utils";
import type { TFunction } from "@/context/i18n-context";

export function VolunteerOpportunityTitleCell({
  attributes,
}: {
  attributes: VolunteerOpportunityAttributes;
}) {
  return (
    <div className="min-w-0 flex flex-col gap-0.5">
      <p className="font-medium text-foreground truncate">{attributes.title}</p>
      {attributes.time_commitment && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="size-3 shrink-0" />
          <span className="truncate">{attributes.time_commitment}</span>
        </div>
      )}
    </div>
  );
}

export function VolunteerOpportunityProgressCell({
  attributes,
  t,
}: {
  attributes: VolunteerOpportunityAttributes;
  t: TFunction;
}) {
  const { enrolled_count, volunteers_needed, is_full } = attributes;
  const percentage =
    volunteers_needed > 0
      ? Math.min(100, Math.round((enrolled_count / volunteers_needed) * 100))
      : 0;

  return (
    <div className="w-full min-w-[140px] max-w-[180px] flex flex-col gap-1.5 py-0.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 font-medium text-foreground">
          <Users className="size-3.5 text-muted-foreground shrink-0" />
          <span>{enrolled_count} / {volunteers_needed}</span>
        </div>
        <span className={cn("font-semibold text-[11px]", is_full ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>
          {is_full ? t("volunteering.opportunities.columns.full") : `${percentage}%`}
        </span>
      </div>
      <Progress
        value={percentage}
        className="h-1.5 bg-muted/60"
        indicatorClassName={cn(is_full ? "bg-emerald-500 dark:bg-emerald-400" : percentage >= 80 ? "bg-amber-500 dark:bg-amber-400" : "bg-primary")}
      />
    </div>
  );
}

