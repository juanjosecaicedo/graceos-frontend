"use client";

import Link from "next/link";
import { DoorOpen, ScanLine, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useChurchScope } from "@/modules/church-scope/context";
import { useKidsCheckinLive } from "../../hooks/useKidsCheckinQueries";
import { LiveAlerts } from "./live-alerts";
import { LivePendingPickups } from "./live-pending-pickups";
import { LiveRoomCard } from "./live-room-card";
import { LiveStats } from "./live-stats";

/** Today's check-in at a glance; refreshes every few seconds. */
export function KidsCheckinLiveContent() {
  const { t } = useTranslation();
  const { churchId } = useChurchScope();
  const { hasPermission } = usePermissions();
  const { data, isLoading } = useKidsCheckinLive(churchId);
  const live = data?.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {hasPermission(PERMISSIONS.KIDS_CHECKIN.OPERATE) && (
          <Button asChild><Link href="/kids-checkin/station"><ScanLine className="mr-2 h-4 w-4" />{t("kids_checkin.live.open_station")}</Link></Button>
        )}
        <Button asChild variant="outline"><Link href="/kids-checkin/rooms"><DoorOpen className="mr-2 h-4 w-4" />{t("kids_checkin.live.rooms")}</Link></Button>
        {hasPermission(PERMISSIONS.KIDS_CHECKIN.MANAGE) && (
          <Button asChild variant="outline"><Link href="/kids-checkin/settings"><Settings className="mr-2 h-4 w-4" />{t("kids_checkin.live.settings")}</Link></Button>
        )}
      </div>

      <LiveStats live={live} isLoading={isLoading} />

      {isLoading || !live ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            <h2 className="text-sm font-medium text-muted-foreground">{t("kids_checkin.live.rooms_title")}</h2>
            {live.rooms.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("kids_checkin.live.no_rooms")}</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {live.rooms.map((room) => <LiveRoomCard key={room.id} room={room} />)}
              </div>
            )}
          </div>
          <div className="space-y-6">
            <LivePendingPickups pickups={live.pending_pickups} churchId={churchId} />
            <LiveAlerts alerts={live.unanswered_alerts} />
          </div>
        </div>
      )}
    </div>
  );
}
