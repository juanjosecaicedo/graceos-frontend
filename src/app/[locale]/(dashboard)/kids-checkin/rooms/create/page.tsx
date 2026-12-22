"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ChurchRequired } from "@/modules/church-scope/components/church-required";
import { KidRoomFormPage } from "@/modules/kids-checkin/components/rooms/kid-room-form-page";
import { LayoutPage } from "../../../layoutPage";

export default function CreateKidRoomPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("kids_checkin.rooms.create_title")}
      description={t("kids_checkin.rooms.create_description")}
      permission_view={PERMISSIONS.KIDS_CHECKIN.MANAGE}
      backUrl="/kids-checkin/rooms"
      breadcrumbs={[
        { label: t("kids_checkin.breadcrumb"), href: "/kids-checkin" },
        { label: t("kids_checkin.rooms.breadcrumb"), href: "/kids-checkin/rooms" },
        { label: t("kids_checkin.rooms.create_breadcrumb") },
      ]}
    >
      <ChurchRequired>
        <KidRoomFormPage />
      </ChurchRequired>
    </LayoutPage>
  );
}
