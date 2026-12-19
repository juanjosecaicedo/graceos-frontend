"use client";

import { AlertCircle, CheckCircle2, HeartHandshake, MessageSquareWarning } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { usePrayerRequestStatistics } from "../hooks/usePrayerWallQueries";

/** Counters above the prayer requests list. */
export function PrayerRequestsStats() {
  const { t } = useTranslation();
  const { data, isLoading } = usePrayerRequestStatistics();
  const stats = data?.data;

  const cards = [
    { key: "active", icon: HeartHandshake, value: stats?.active },
    { key: "urgent", icon: AlertCircle, value: stats?.urgent },
    { key: "answered_this_month", icon: CheckCircle2, value: stats?.answered_this_month },
    { key: "pending_encouragements", icon: MessageSquareWarning, value: stats?.pending_encouragements },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ key, icon: Icon, value }) => (
        <Card key={key}>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">{t(`prayer_requests.stats.${key}`)}</p>
              {isLoading ? (
                <Skeleton className="mt-2 h-7 w-12" />
              ) : (
                <p className="mt-1 text-2xl font-semibold">{value ?? 0}</p>
              )}
            </div>
            <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
