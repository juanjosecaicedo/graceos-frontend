"use client";

import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ServiceTargetAudience } from "@/modules/services/types";
import { NotificationRecipients } from "@/types/notifications";

interface ServiceAudienceBadgeProps {
  audience?: ServiceTargetAudience | null;
  recipients?: NotificationRecipients | null;
  t: (key: string, params?: Record<string, string | number>) => string;
}

export function ServiceAudienceBadge({
  audience,
  recipients,
  t,
}: ServiceAudienceBadgeProps) {
  const resolvedAudience = audience ?? "general";
  const isCustom = recipients?.mode === "custom";
  const segmentsCount = recipients?.segments?.length ?? 0;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant={resolvedAudience === "general" ? "outline" : "secondary"}>
        {t(`services.target_audience.${resolvedAudience}`)}
      </Badge>
      {isCustom && (
        <Badge variant="outline" className="gap-1 text-xs text-muted-foreground">
          <Users className="size-3" />
          {segmentsCount > 0
            ? t("services.table.segmented_count", { count: segmentsCount })
            : t("services.table.segmented")}
        </Badge>
      )}
    </div>
  );
}
