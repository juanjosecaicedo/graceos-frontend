"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { FallbackVerseFormContent } from "@/modules/daily-verses/components/FallbackVerseFormContent";

export default function CreateFallbackVersePage() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.DAILY_VERSES.CREATE}
      allowSystem
      title={t("daily_verse.fallback.create_title")}
      description={t("daily_verse.fallback.page_description")}
      backUrl={`/${locale}/platform/daily-verses/fallback-verses`}
      breadcrumbs={[
        { label: t("daily_verse.page.breadcrumb"), href: `/${locale}/platform/daily-verses` },
        {
          label: t("daily_verse.fallback.breadcrumb"),
          href: `/${locale}/platform/daily-verses/fallback-verses`,
        },
        { label: t("daily_verse.fallback.create_btn") },
      ]}
    >
      <FallbackVerseFormContent />
    </LayoutPage>
  );
}

