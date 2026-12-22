"use client";

import { Baby, Home, LogOut } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { KidsCheckinLive } from "../../types";

export function LiveStats({ live, isLoading }: { live?: KidsCheckinLive; isLoading: boolean }) {
  const { t } = useTranslation();
  const cards = [
    { key: "in_rooms", icon: Baby, value: live?.in_rooms },
    { key: "families", icon: Home, value: live?.families },
    { key: "checked_out", icon: LogOut, value: live?.checked_out },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {cards.map(({ key, icon: Icon, value }) => (
        <Card key={key}>
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs text-muted-foreground">{t(`kids_checkin.live.stats.${key}`)}</p>
              {isLoading ? <Skeleton className="mt-2 h-7 w-12" /> : <p className="mt-1 text-2xl font-semibold">{value ?? 0}</p>}
            </div>
            <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
