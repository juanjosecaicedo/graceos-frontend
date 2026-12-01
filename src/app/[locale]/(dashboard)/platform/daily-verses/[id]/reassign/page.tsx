"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { AssignmentReassignContent } from "@/modules/daily-verses/components/AssignmentReassignContent";

export default function DailyVerseAssignmentReassignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      permission_view={PERMISSIONS.DAILY_VERSES.REASSIGN}
      allowSystem
      title={t("daily_verse.reassign.page_title")}
      description={t("daily_verse.reassign.page_description")}
      backUrl={`/${locale}/platform/daily-verses/${id}`}
      breadcrumbs={[
        { label: t("daily_verse.page.breadcrumb"), href: `/${locale}/platform/daily-verses` },
        { label: `#${id}`, href: `/${locale}/platform/daily-verses/${id}` },
        { label: t("daily_verse.actions.reassign") },
      ]}
    >
      <AssignmentReassignContent id={id} />
    </LayoutPage>
  );
}

