"use client";

import { LayoutPage } from "../layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import TestimoniesContent from "@/modules/testimonies/components/testimonies-content";

export default function TestimoniesPageContent() {
  const { t } = useTranslation();
  return (
    <LayoutPage
      title={t("testimonies.title")}
      description={t("testimonies.description")}
      permission_view={PERMISSIONS.TESTIMONIES.VIEW}
      breadcrumbs={[{ label: t("testimonies.list.breadcrumb"), href: "/testimonies" }]}
    >
      <TestimoniesContent />
    </LayoutPage>
  );
}
