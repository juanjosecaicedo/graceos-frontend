"use client";

import { useTranslation } from "@/context/i18n-context";
import { LayoutPage } from "../layoutPage";
import TasksContent from "@/modules/tasks/components/tasks-content";
import { PERMISSIONS } from "@/lib/permissions";

export default function TasksPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("tasks.title") || "Tareas"}
      description={t("tasks.subtitle") || "Gestiona y da seguimiento a las actividades y asignaciones de tu iglesia"}
      permission_view={PERMISSIONS.TASKS.VIEW}
      breadcrumbs={[
        { label: t("tasks.title") || "Tareas" },
      ]}
    >
      <TasksContent />
    </LayoutPage>
  );
}
