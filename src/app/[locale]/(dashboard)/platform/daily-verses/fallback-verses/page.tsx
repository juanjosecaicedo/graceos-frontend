"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { FallbackVersesListContent } from "@/modules/daily-verses/components/FallbackVersesListContent";

export default function FallbackVersesPage() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.DAILY_VERSES.VIEW}
      allowSystem
      title={t("daily_verse.fallback.page_title")}
      description={t("daily_verse.fallback.page_description")}
      backUrl={`/${locale}/platform/daily-verses`}
      breadcrumbs={[
        { label: t("daily_verse.page.breadcrumb"), href: `/${locale}/platform/daily-verses` },
        { label: t("daily_verse.fallback.breadcrumb") },
      ]}
    >
      <FallbackVersesListContent />
    </LayoutPage>
  );
}

