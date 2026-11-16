"use client";

import { LayoutPage } from "../layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import PastoralVisitsContent from "@/modules/pastoral-visits/components/pastoral-visits-content";

export default function PastoralVisitsPageContent() {
  const { t } = useTranslation();
  return (
    <LayoutPage
      title={t("pastoral_visits.title")}
      description={t("pastoral_visits.description")}
      permission_view={PERMISSIONS.PASTORAL_VISITS.VIEW}
      breadcrumbs={[{ label: t("pastoral_visits.list.breadcrumb"), href: "/pastoral-visits" }]}
    >
      <PastoralVisitsContent />
    </LayoutPage>
  );
}
