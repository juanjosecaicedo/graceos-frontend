"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ChurchRequired } from "@/modules/church-scope/components/church-required";
import { KidRoomsContent } from "@/modules/kids-checkin/components/rooms/kid-rooms-content";
import { LayoutPage } from "../../layoutPage";

export default function KidRoomsPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("kids_checkin.rooms.title")}
      description={t("kids_checkin.rooms.description")}
      permission_view={[PERMISSIONS.KIDS_CHECKIN.VIEW, PERMISSIONS.KIDS_CHECKIN.OPERATE, PERMISSIONS.KIDS_CHECKIN.MANAGE]}
      backUrl="/kids-checkin"
      breadcrumbs={[
        { label: t("kids_checkin.breadcrumb"), href: "/kids-checkin" },
        { label: t("kids_checkin.rooms.breadcrumb") },
      ]}
    >
      <ChurchRequired>
        <KidRoomsContent />
      </ChurchRequired>
    </LayoutPage>
  );
}
