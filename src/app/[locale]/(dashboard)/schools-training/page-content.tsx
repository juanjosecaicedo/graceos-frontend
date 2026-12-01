"use client";

import { useState } from "react";
import CoursesContent from "@/modules/schools-training/components/courses-content";
import { LayoutPage } from "../layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/lib/permissions";
import { Plus, Users } from "lucide-react";

export default function SchoolsTrainingPage() {
  const { t, locale } = useTranslation();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isStudentsOpen, setIsStudentsOpen] = useState(false);

  return (
    <LayoutPage
      title={t("schools.title")}
      description={t("schools.subtitle")}
      permission_view={PERMISSIONS.COURSES.VIEW}
      breadcrumbs={[{ label: t("schools.title"), href: `/${locale}/schools-training` }]}
      toolbar={
        <div className="flex items-center gap-2.5">
          <PermissionGuard permissions={[PERMISSIONS.COURSE_ENROLLMENTS.VIEW]}>
            <Button
              variant="outline"
              onClick={() => setIsStudentsOpen(true)}
              className="gap-2 rounded-xl bg-card font-medium"
            >
              <Users className="size-4" />
              {t("schools.actions.students")}
            </Button>
          </PermissionGuard>
          <PermissionGuard permissions={[PERMISSIONS.COURSES.CREATE]}>
            <Button
              onClick={() => setIsCreateOpen(true)}
              className="gap-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-medium shadow-xs"
            >
              <Plus className="size-4" />
              {t("schools.actions.new_course")}
            </Button>
          </PermissionGuard>
        </div>
      }
    >
      <CoursesContent
        isDialogOpen={isCreateOpen}
        onDialogOpenChange={setIsCreateOpen}
        isStudentsOpen={isStudentsOpen}
        onStudentsOpenChange={setIsStudentsOpen}
      />
    </LayoutPage>
  );
}
