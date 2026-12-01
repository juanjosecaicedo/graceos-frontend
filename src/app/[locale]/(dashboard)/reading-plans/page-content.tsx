"use client";

import { LayoutPage } from "../layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import ReadingPlansContent from "@/modules/reading-plans/components/reading-plans-content";

export default function ReadingPlansPageContent() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("reading_plans.title")}
      description={t("reading_plans.description")}
      permission_view={PERMISSIONS.READING_PLANS.VIEW}
      breadcrumbs={[
        { label: t("reading_plans.list.breadcrumb"), href: "/reading-plans" },
      ]}
    >
      <ReadingPlansContent />
    </LayoutPage>
  );
}
