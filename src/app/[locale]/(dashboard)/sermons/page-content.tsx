"use client";

import { LayoutPage } from "../layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import SermonsContent from "@/modules/sermons/components/sermons-content";

export default function SermonsPageContent() {
  const { t } = useTranslation();
  return (
    <LayoutPage
      title={t("sermons.title")}
      description={t("sermons.description")}
      permission_view={PERMISSIONS.SERMONS.VIEW}
      breadcrumbs={[{ label: t("sermons.list.breadcrumb"), href: "/sermons" }]}
    >
      <SermonsContent />
    </LayoutPage>
  );
}
