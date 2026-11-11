"use client";

import { Suspense } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { AssignmentCreateContent } from "@/modules/daily-verses/components/AssignmentCreateContent";

export default function CreateDailyVerseAssignmentPage() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.DAILY_VERSES.ASSIGN}
      allowSystem
      title={t("daily_verse.create.title")}
      description={t("daily_verse.create.description")}
      backUrl={`/${locale}/platform/daily-verses`}
      breadcrumbs={[
        { label: t("daily_verse.page.breadcrumb"), href: `/${locale}/platform/daily-verses` },
        { label: t("daily_verse.create.breadcrumb") },
      ]}
    >
      <Suspense fallback={<p className="text-sm text-muted-foreground">{t("common.loading")}</p>}>
        <AssignmentCreateContent />
      </Suspense>
    </LayoutPage>
  );
}

