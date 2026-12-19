"use client";

import { use } from "react";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { KidRoomFormPage } from "@/modules/kids-checkin/components/rooms/kid-room-form-page";
import { LayoutPage } from "../../../../layoutPage";

export default function EditKidRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("kids_checkin.rooms.edit_title")}
      description={t("kids_checkin.rooms.edit_description")}
      permission_view={PERMISSIONS.KIDS_CHECKIN.MANAGE}
      backUrl="/kids-checkin/rooms"
      breadcrumbs={[
        { label: t("kids_checkin.breadcrumb"), href: "/kids-checkin" },
        { label: t("kids_checkin.rooms.breadcrumb"), href: "/kids-checkin/rooms" },
        { label: t("kids_checkin.rooms.edit_breadcrumb") },
      ]}
    >
      <KidRoomFormPage id={id} />
    </LayoutPage>
  );
}
