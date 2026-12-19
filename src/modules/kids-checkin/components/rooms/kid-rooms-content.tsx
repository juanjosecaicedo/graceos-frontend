"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useChurchScope } from "@/modules/church-scope/context";
import { useKidRooms } from "../../hooks/useKidRooms";
import { KidRoomCard } from "./kid-room-card";

/** Rooms of the active church with today's occupancy. */
export function KidRoomsContent() {
  const { t } = useTranslation();
  const { churchId } = useChurchScope();
  const { hasPermission } = usePermissions();
  const { data, isLoading } = useKidRooms({ church_id: churchId });
  const canManage = hasPermission(PERMISSIONS.KIDS_CHECKIN.MANAGE);
  const rooms = data?.data ?? [];

  return (
    <div className="space-y-4">
      {canManage && (
        <Button asChild>
          <Link href="/kids-checkin/rooms/create"><Plus className="mr-2 h-4 w-4" />{t("kids_checkin.rooms.new")}</Link>
        </Button>
      )}
      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : rooms.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("kids_checkin.rooms.empty")}</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room) => <KidRoomCard key={room.id} room={room} canManage={canManage} />)}
        </div>
      )}
    </div>
  );
}
