"use client"

import { LayoutPage } from "../layoutPage";
import ServicesContent from "@/modules/services/components/services-content";
import { useTranslation } from "@/context/i18n-context";

export default function ServicesPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("services.title")}
      description={t("services.description")}
      permission_view="view_services"
      breadcrumbs={[{ label: t("services.breadcrumbs"), href: "/services" }]}
    >
      <ServicesContent />
    </LayoutPage>
  )
}