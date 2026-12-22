"use client";

import { ShieldCheck } from "lucide-react";
import { PrayerRequestResource } from "../types";
import { PrayerRequestUrgencyBadge } from "./prayer-request-urgency-badge";

export function PrayerRequestTitleCell({ request }: { request: PrayerRequestResource }) {
  const attrs = request.attributes;

  return (
    <div className="flex max-w-[320px] flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <span className="truncate text-sm font-medium">{attrs.title}</span>
        {attrs.is_moderated && <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
      </div>
      <span className="line-clamp-1 text-xs text-muted-foreground">{attrs.description}</span>
      {(attrs.is_urgent || attrs.needs_renewal) && (
        <div className="flex flex-wrap gap-1">
          <PrayerRequestUrgencyBadge isUrgent={attrs.is_urgent} needsRenewal={attrs.needs_renewal} />
        </div>
      )}
    </div>
  );
}
