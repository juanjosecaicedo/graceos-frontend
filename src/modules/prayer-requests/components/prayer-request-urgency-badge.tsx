"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  isUrgent: boolean;
  needsRenewal?: boolean;
  notified?: boolean;
}

/** "Urgent" and "to renew" marks of a request. */
export function PrayerRequestUrgencyBadge({ isUrgent, needsRenewal, notified }: Props) {
  const { t } = useTranslation();

  return (
    <>
      {isUrgent && (
        <Badge variant="outline" className="gap-1.5 border-destructive/40 text-destructive">
          <span className="h-1.5 w-1.5 rounded-full bg-destructive" aria-hidden="true" />
          {t(notified ? "prayer_requests.urgency.urgent_notified" : "prayer_requests.urgency.urgent")}
        </Badge>
      )}
      {needsRenewal && (
        <Badge variant="secondary" className="bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
          {t("prayer_requests.urgency.needs_renewal")}
        </Badge>
      )}
    </>
  );
}
