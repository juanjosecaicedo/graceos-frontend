"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { GlobalStatsContent } from "@/modules/daily-verses/components/GlobalStatsContent";

export default function DailyVerseStatsPage() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.DAILY_VERSES.STATS}
      allowSystem
      title={t("daily_verse.stats.page_title")}
      description={t("daily_verse.stats.page_description")}
      backUrl={`/${locale}/platform/daily-verses`}
      breadcrumbs={[
        { label: t("daily_verse.page.breadcrumb"), href: `/${locale}/platform/daily-verses` },
        { label: t("daily_verse.nav.stats") },
      ]}
    >
      <GlobalStatsContent />
    </LayoutPage>
  );
}

