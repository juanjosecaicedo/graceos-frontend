"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ChurchRequired } from "@/modules/church-scope/components/church-required";
import { StationContent } from "@/modules/kids-checkin/components/station/station-content";
import { LayoutPage } from "../../layoutPage";

export default function KidsCheckinStationPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("kids_checkin.station.title")}
      description={t("kids_checkin.station.description")}
      permission_view={PERMISSIONS.KIDS_CHECKIN.OPERATE}
      backUrl="/kids-checkin"
      breadcrumbs={[
        { label: t("kids_checkin.breadcrumb"), href: "/kids-checkin" },
        { label: t("kids_checkin.station.breadcrumb") },
      ]}
    >
      <ChurchRequired>
        <StationContent />
      </ChurchRequired>
    </LayoutPage>
  );
}
