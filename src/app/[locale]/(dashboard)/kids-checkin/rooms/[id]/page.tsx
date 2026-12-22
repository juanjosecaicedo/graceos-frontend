"use client";

import { use } from "react";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useKidRoom } from "@/modules/kids-checkin/hooks/useKidRooms";
import { KidRoomRosterContent } from "@/modules/kids-checkin/components/room/kid-room-roster-content";
import { LayoutPage } from "../../../layoutPage";

export default function KidRoomRosterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();
  const { data } = useKidRoom(id);
  const name = data?.data.attributes.name ?? "";

  return (
    <LayoutPage
      title={name || t("kids_checkin.room.title")}
      description={t("kids_checkin.room.description")}
      permission_view={PERMISSIONS.KIDS_CHECKIN.OPERATE}
      backUrl="/kids-checkin/rooms"
      breadcrumbs={[
        { label: t("kids_checkin.breadcrumb"), href: "/kids-checkin" },
        { label: t("kids_checkin.rooms.breadcrumb"), href: "/kids-checkin/rooms" },
        { label: name || t("kids_checkin.room.title") },
      ]}
    >
      <KidRoomRosterContent roomId={id} />
    </LayoutPage>
  );
}
