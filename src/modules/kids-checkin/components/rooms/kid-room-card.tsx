"use client";

import Link from "next/link";
import { Pencil, Trash2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { useKidRoomsMutations } from "../../hooks/useKidRoomsMutations";
import { KidRoomResource, splitAge } from "../../types";
import { ConfirmDeleteRoom } from "./confirm-delete-room";

export function KidRoomCard({ room, canManage }: { room: KidRoomResource; canManage: boolean }) {
  const { t } = useTranslation();
  const { remove } = useKidRoomsMutations();
  const a = room.attributes;
  const range = t("kids_checkin.rooms.age_range", {
    from: t("kids_checkin.age", splitAge(a.min_age_months)),
    to: t("kids_checkin.age", splitAge(a.max_age_months)),
  });

  return (
    <Card>
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-medium">{a.name}</p>
            <p className="text-xs text-muted-foreground">{range}</p>
          </div>
          {!a.is_active && <Badge variant="secondary">{t("kids_checkin.rooms.inactive")}</Badge>}
        </div>
        <p className="text-sm text-muted-foreground">
          {a.capacity
            ? t("kids_checkin.live.occupancy", { count: a.occupancy ?? 0, capacity: a.capacity })
            : t("kids_checkin.rooms.in_room", { count: a.occupancy ?? 0 })}
          {a.location ? ` · ${a.location}` : ""}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href={`/kids-checkin/rooms/${room.id}`}><Users className="mr-2 h-4 w-4" />{t("kids_checkin.rooms.open")}</Link>
          </Button>
          {canManage && (
            <>
              <Button asChild size="sm" variant="ghost">
                <Link href={`/kids-checkin/rooms/${room.id}/edit`} aria-label={t("kids_checkin.rooms.edit")}><Pencil className="h-4 w-4" /></Link>
              </Button>
              <ConfirmDeleteRoom name={a.name} onConfirm={() => remove.mutate(room.id)}>
                <Button size="sm" variant="ghost" aria-label={t("kids_checkin.rooms.delete")}><Trash2 className="h-4 w-4" /></Button>
              </ConfirmDeleteRoom>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
