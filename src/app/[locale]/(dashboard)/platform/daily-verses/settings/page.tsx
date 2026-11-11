"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { DailyVerseSettingsContent } from "@/modules/daily-verses/components/DailyVerseSettingsContent";

export default function DailyVerseSettingsPage() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.DAILY_VERSES.SETTINGS}
      allowSystem
      title={t("daily_verse.settings.page_title")}
      description={t("daily_verse.settings.page_description")}
      backUrl={`/${locale}/platform/daily-verses`}
      breadcrumbs={[
        { label: t("daily_verse.page.breadcrumb"), href: `/${locale}/platform/daily-verses` },
        { label: t("daily_verse.nav.settings") },
      ]}
    >
      <DailyVerseSettingsContent />
    </LayoutPage>
  );
}

