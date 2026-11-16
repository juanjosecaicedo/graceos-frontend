"use client";

import { LayoutPage } from "../layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import PrayerRequestsContent from "@/modules/prayer-requests/components/prayer-requests-content";

export default function PrayerRequestsPageContent() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("prayer_requests.title")}
      description={t("prayer_requests.description")}
      permission_view={PERMISSIONS.PRAYER_REQUESTS.VIEW}
      breadcrumbs={[
        { label: t("prayer_requests.list.breadcrumb"), href: "/prayer-requests" },
      ]}
    >
      <PrayerRequestsContent />
    </LayoutPage>
  );
}
