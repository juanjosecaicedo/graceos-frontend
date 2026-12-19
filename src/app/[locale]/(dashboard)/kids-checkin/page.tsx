"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ChurchRequired } from "@/modules/church-scope/components/church-required";
import { KidsCheckinLiveContent } from "@/modules/kids-checkin/components/live/kids-checkin-live-content";
import { LayoutPage } from "../layoutPage";

export default function KidsCheckinPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("kids_checkin.live.title")}
      description={t("kids_checkin.live.description")}
      permission_view={[PERMISSIONS.KIDS_CHECKIN.VIEW, PERMISSIONS.KIDS_CHECKIN.OPERATE]}
      breadcrumbs={[{ label: t("kids_checkin.breadcrumb") }]}
    >
      <ChurchRequired>
        <KidsCheckinLiveContent />
      </ChurchRequired>
    </LayoutPage>
  );
}
