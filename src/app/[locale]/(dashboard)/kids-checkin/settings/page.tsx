"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ChurchRequired } from "@/modules/church-scope/components/church-required";
import { KidsCheckinSettingsContent } from "@/modules/kids-checkin/components/settings/kids-checkin-settings-content";
import { LayoutPage } from "../../layoutPage";

export default function KidsCheckinSettingsPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("kids_checkin.settings.title")}
      description={t("kids_checkin.settings.description")}
      permission_view={PERMISSIONS.KIDS_CHECKIN.MANAGE}
      backUrl="/kids-checkin"
      breadcrumbs={[
        { label: t("kids_checkin.breadcrumb"), href: "/kids-checkin" },
        { label: t("kids_checkin.settings.breadcrumb") },
      ]}
    >
      <ChurchRequired>
        <KidsCheckinSettingsContent />
      </ChurchRequired>
    </LayoutPage>
  );
}
