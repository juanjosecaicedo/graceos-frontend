"use client";

import { useState } from "react";
import Link from "next/link";
import { ClipboardCheck, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { useCourseAssessments } from "../../hooks/useAssessmentsQueries";
import { useAssessmentsMutations } from "../../hooks/useAssessmentsMutations";
import { CourseDeleteDialog } from "../detail/course-delete-dialog";
import { AssessmentListCard } from "./assessment-list-card";

/** Evaluations of a course: one quiz per lesson and the final exam. */
export function CourseAssessmentsTab({ courseId }: { courseId: number }) {
  const { t, locale } = useTranslation();
  const { hasPermission } = usePermissions();
  const { data, isLoading } = useCourseAssessments({ course_id: courseId });
  const { destroy } = useAssessmentsMutations();
  const [deleting, setDeleting] = useState<string | null>(null);
  const baseHref = `/${locale}/schools-training/${courseId}/assessments`;
  const items = data?.data ?? [];
  const canCreate = hasPermission(PERMISSIONS.COURSE_ASSESSMENTS.CREATE);

  return (
    <div className="space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold">{t("schools.assessments.title")}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{t("schools.assessments.subtitle")}</p>
        </div>
        {canCreate && (
          <Button asChild size="sm" className="gap-1.5">
            <Link href={`${baseHref}/create`}><Plus className="size-4" />{t("schools.assessments.new")}</Link>
          </Button>
        )}
      </div>
      <div className="space-y-2.5">
        {isLoading && <p className="p-6 text-center text-xs text-muted-foreground">{t("common.loading")}</p>}
        {!isLoading && items.length === 0 && (
          <div className="rounded-2xl border border-dashed p-8 text-center">
            <ClipboardCheck className="mx-auto mb-2 size-8 text-muted-foreground" />
            <p className="text-sm font-semibold">{t("schools.assessments.empty_title")}</p>
            <p className="text-xs text-muted-foreground">{t("schools.assessments.empty_description")}</p>
          </div>
        )}
        {items.map((a) => (
          <AssessmentListCard
            key={a.id} assessment={a} baseHref={baseHref}
            canEdit={hasPermission(PERMISSIONS.COURSE_ASSESSMENTS.EDIT)}
            canDelete={hasPermission(PERMISSIONS.COURSE_ASSESSMENTS.DELETE)}
            onDelete={setDeleting}
          />
        ))}
      </div>
      <CourseDeleteDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
        title={t("schools.assessments.delete_title")}
        description={t("schools.assessments.delete_description")}
        onConfirm={async () => { if (deleting) { await destroy.mutateAsync(deleting).catch(() => undefined); setDeleting(null); } }}
        isLoading={destroy.isPending}
      />
    </div>
  );
}
