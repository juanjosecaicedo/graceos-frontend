"use client"

import CoursesContent from "@/modules/schools-training/components/courses-content";
import { LayoutPage } from "../layoutPage";

export default function SchoolsTrainingPage() {
  return (
    <LayoutPage
      title="Escuelas y Formación"
      description="Gestiona cursos de capacitación, lecciones académicas y seguimiento de estudiantes."
      permission_view="view_inventory"
      breadcrumbs={[{ label: "Escuelas y Formación", href: "/schools-training" }]}
    >
      <CoursesContent />
    </LayoutPage>
  );
}
