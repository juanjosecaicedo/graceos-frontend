"use client";

import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/context/i18n-context";
import { KidsCheckinLive } from "../../types";

type Room = KidsCheckinLive["rooms"][number];

/** A room's occupancy and how many teachers it needs right now. */
export function LiveRoomCard({ room }: { room: Room }) {
  const { t } = useTranslation();
  const percent = room.capacity ? Math.min(100, Math.round((room.in_room / room.capacity) * 100)) : 0;
  const teachers = room.kids_per_teacher ? Math.ceil(room.in_room / room.kids_per_teacher) : null;

  return (
    <Link href={`/kids-checkin/rooms/${room.id}`} className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Card className="transition-colors hover:bg-muted/40">
        <CardContent className="space-y-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="font-medium">{room.name}</p>
            <p className="text-sm tabular-nums">
              {room.capacity ? t("kids_checkin.live.occupancy", { count: room.in_room, capacity: room.capacity }) : room.in_room}
            </p>
          </div>
          {room.capacity ? <Progress value={percent} aria-label={t("kids_checkin.live.occupancy_label")} /> : null}
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {teachers !== null && <span>{t("kids_checkin.live.teachers_needed", { count: teachers })}</span>}
            {room.allergies > 0 && (
              <span className="inline-flex items-center gap-1 text-destructive">
                <TriangleAlert className="h-3 w-3" aria-hidden="true" />
                {t("kids_checkin.live.allergies", { count: room.allergies })}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
