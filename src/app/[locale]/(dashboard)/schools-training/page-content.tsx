"use client";

import CoursesContent from "@/modules/schools-training/components/courses-content";
import { LayoutPage } from "../layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function SchoolsTrainingPage() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      title={t("schools.title")}
      description={t("schools.subtitle")}
      permission_view={PERMISSIONS.COURSES.VIEW}
      breadcrumbs={[{ label: t("schools.title"), href: `/${locale}/schools-training` }]}
    >
      <CoursesContent />
    </LayoutPage>
  );
}
