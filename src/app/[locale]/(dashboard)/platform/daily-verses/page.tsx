"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { AssignmentsDashboardContent } from "@/modules/daily-verses/components/AssignmentsDashboardContent";

export default function PlatformDailyVersesPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.DAILY_VERSES.VIEW}
      allowSystem
      title={t("daily_verse.page.title")}
      description={t("daily_verse.page.description")}
      breadcrumbs={[{ label: t("daily_verse.page.breadcrumb") }]}
    >
      <AssignmentsDashboardContent />
    </LayoutPage>
  );
}

