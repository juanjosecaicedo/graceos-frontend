"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { PrayerRequestStatus } from "../types";

const STATUS_VARIANTS: Record<PrayerRequestStatus, string> = {
  active: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  answered: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
  archived: "bg-muted text-muted-foreground border-border",
};

export function PrayerRequestStatusBadge({ status }: { status: PrayerRequestStatus }) {
  const { t } = useTranslation();

  return (
    <Badge variant="outline" className={STATUS_VARIANTS[status] ?? ""}>
      {t(`prayer_requests.status.${status}`)}
    </Badge>
  );
}
