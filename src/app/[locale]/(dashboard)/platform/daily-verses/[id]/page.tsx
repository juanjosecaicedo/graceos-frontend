"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { AssignmentDetailContent } from "@/modules/daily-verses/components/AssignmentDetailContent";

export default function DailyVerseAssignmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.DAILY_VERSES.VIEW}
      allowSystem
      title={t("daily_verse.detail.title")}
      description={t("daily_verse.detail.description")}
      backUrl={`/${locale}/platform/daily-verses`}
      breadcrumbs={[
        { label: t("daily_verse.page.breadcrumb"), href: `/${locale}/platform/daily-verses` },
        { label: `#${id}` },
      ]}
    >
      <AssignmentDetailContent id={id} />
    </LayoutPage>
  );
}

