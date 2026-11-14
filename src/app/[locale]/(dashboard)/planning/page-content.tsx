"use client";

import { LayoutPage } from "../layoutPage";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { AnnualPlanningCalendar } from "@/modules/events/components/AnnualPlanningCalendar";

export default function PlanningPageContent() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("planning.title") || "Planeación de Eventos"}
      description={
        t("planning.description") ||
        "Programación de eventos del año, gestión de borradores y detección de choques de horario"
      }
      permission_view={PERMISSIONS.EVENTS.VIEW}
      breadcrumbs={[{ label: t("sidebar.items.planning"), href: "/planning" }]}
    >
      <AnnualPlanningCalendar showHeaderTitle={false} />
    </LayoutPage>
  );
}
