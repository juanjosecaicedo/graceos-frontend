"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { SettingsContent } from "@/modules/worship/components/settings/settings-content";
import { LayoutPage } from "../../layoutPage";

export default function WorshipSettingsPage() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      permission_view={[PERMISSIONS.WORSHIP.VIEW, PERMISSIONS.WORSHIP.MANAGE]}
      title={t("worship.settings.title")}
      description={t("worship.settings.description")}
      docsUrl="/docs/alabanza"
      breadcrumbs={[
        { label: t("worship.title"), href: `/${locale}/worship` },
        { label: t("worship.settings.title") },
      ]}
    >
      <SettingsContent />
    </LayoutPage>
  );
}
