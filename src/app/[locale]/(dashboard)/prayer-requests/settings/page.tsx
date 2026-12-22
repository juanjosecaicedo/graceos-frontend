"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ChurchRequired } from "@/modules/church-scope/components/church-required";
import { PrayerWallSettingsContent } from "@/modules/prayer-requests/components/settings/prayer-wall-settings-content";
import { LayoutPage } from "../../layoutPage";

export default function PrayerWallSettingsPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("prayer_requests.settings.title")}
      description={t("prayer_requests.settings.description")}
      permission_view={PERMISSIONS.PRAYER_REQUESTS.MODERATE}
      backUrl="/prayer-requests"
      breadcrumbs={[
        { label: t("prayer_requests.list.breadcrumb"), href: "/prayer-requests" },
        { label: t("prayer_requests.settings.breadcrumb") },
      ]}
    >
      <ChurchRequired>
        <PrayerWallSettingsContent />
      </ChurchRequired>
    </LayoutPage>
  );
}
