"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useKidRoomRoster } from "../../hooks/useKidsCheckinQueries";
import { RosterKidCard } from "./roster-kid-card";

/** Teacher's view: who is in the room, allergies first, and quick actions. */
export function KidRoomRosterContent({ roomId }: { roomId: string }) {
  const { t } = useTranslation();
  const { data, isLoading } = useKidRoomRoster(roomId);
  const kids = [...(data?.data ?? [])].sort(
    (a, b) => Number(Boolean(b.attributes.allergies)) - Number(Boolean(a.attributes.allergies))
  );

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{t("kids_checkin.room.count", { count: kids.length })}</p>
      {kids.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("kids_checkin.room.empty")}</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {kids.map((kid) => <RosterKidCard key={kid.id} kid={kid} roomId={roomId} />)}
        </ul>
      )}
    </div>
  );
}
