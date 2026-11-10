"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { AlertTriangle, ExternalLink, MapPin } from "lucide-react";
import type { EventResource } from "@/modules/events/types";
import { useTranslation } from "@/context/i18n-context";
import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

interface Props {
  event: EventResource;
}

export function PlanningDayEventItem({ event }: Props) {
  const { t } = useTranslation();
  const attrs = event.attributes;
  const isEvtConflict = attrs.has_conflict;
  const isDraft = attrs.status === "draft";
  const timeStart = attrs.start_date ? format(parseISO(attrs.start_date), "HH:mm") : "--:--";
  const timeEnd = attrs.end_date ? format(parseISO(attrs.end_date), "HH:mm") : "";

  return (
    <div
      className={cn(
        "p-2.5 rounded-lg border text-xs flex flex-col gap-1.5 transition-colors",
        isEvtConflict
          ? "border-rose-500/40 bg-rose-500/10 text-rose-950 dark:text-rose-200"
          : isDraft
          ? "border-amber-500/30 bg-amber-500/5 text-foreground"
          : "border-purple-500/30 bg-purple-500/5 text-foreground"
      )}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="font-mono font-bold text-[11px] bg-background/80 px-1.5 py-0.5 rounded border border-border/60">
          {timeStart} {timeEnd && `- ${timeEnd}`}
        </span>
        <Badge
          variant="outline"
          className={cn(
            "text-[9px] font-mono px-1 py-0 uppercase",
            isDraft ? "text-amber-600 border-amber-500/40" : "text-blue-600 border-blue-500/40"
          )}
        >
          {isDraft ? t("events.statuses.draft_label") : attrs.status}
        </Badge>
      </div>

      <span className="font-semibold text-foreground text-xs leading-snug">{attrs.title}</span>

      {attrs.location && (
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <MapPin className="size-3 shrink-0" />
          <span className="truncate">{attrs.location}</span>
        </div>
      )}

      {isEvtConflict && attrs.conflicts_with && attrs.conflicts_with.length > 0 && (
        <div className="mt-1 p-1.5 rounded-md bg-rose-500/15 border border-rose-500/30 flex items-start gap-1.5 text-[10px] text-rose-700 dark:text-rose-300">
          <AlertTriangle className="size-3 shrink-0 mt-0.5 text-rose-600" />
          <div className="flex flex-col">
            <span className="font-bold">{t("planning.popover.conflict_detected")}</span>
            {attrs.conflicts_with.map((conflict, cIdx) => (
              <span key={cIdx} className="truncate">{t("planning.popover.conflict_with", { title: conflict.title })}</span>
            ))}
          </div>
        </div>
      )}

      <div className="pt-1 flex items-center justify-end">
        <Link href={`/events/${event.id}`} className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline">
          <span>{t("planning.popover.view_details")}</span>
          <ExternalLink className="size-3" />
        </Link>
      </div>
    </div>
  );
}
