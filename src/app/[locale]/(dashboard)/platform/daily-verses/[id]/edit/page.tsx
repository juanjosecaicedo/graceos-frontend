"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { AssignmentEditContent } from "@/modules/daily-verses/components/AssignmentEditContent";

export default function DailyVerseAssignmentEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.DAILY_VERSES.ASSIGN}
      allowSystem
      title={t("daily_verse.edit.title")}
      description={t("daily_verse.edit.description")}
      backUrl={`/${locale}/platform/daily-verses/${id}`}
      breadcrumbs={[
        { label: t("daily_verse.page.breadcrumb"), href: `/${locale}/platform/daily-verses` },
        { label: `#${id}`, href: `/${locale}/platform/daily-verses/${id}` },
        { label: t("common.edit") },
      ]}
    >
      <AssignmentEditContent id={id} />
    </LayoutPage>
  );
}

