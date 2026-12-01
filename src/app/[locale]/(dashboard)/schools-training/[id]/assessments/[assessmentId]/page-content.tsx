"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { AssessmentResults } from "@/modules/schools-training/components/assessments/assessment-results";
import { useAssessmentPageContext } from "@/modules/schools-training/hooks/useAssessmentPageContext";
import { useCourseAssessment } from "@/modules/schools-training/hooks/useAssessmentsQueries";
import { LayoutPage } from "../../../../layoutPage";

export default function AssessmentResultsPageContent() {
  const { assessmentId, courseHref, breadcrumbs, t } = useAssessmentPageContext();
  const { hasPermission } = usePermissions();
  const { data } = useCourseAssessment(assessmentId);
  const a = data?.data.attributes;

  return (
    <LayoutPage
      title={a?.title ?? t("schools.assessments.results.title")}
      description={a ? (a.is_final ? t("schools.assessments.final_exam") : t("schools.assessments.lesson_quiz", { name: a.lesson_name ?? "" })) : undefined}
      permission_view={PERMISSIONS.COURSE_ASSESSMENTS.VIEW}
      backUrl={courseHref}
      breadcrumbs={[...breadcrumbs, { label: t("schools.assessments.results.breadcrumb") }]}
    >
      {hasPermission(PERMISSIONS.COURSE_ASSESSMENTS.EDIT) && assessmentId && (
        <div className="mb-4 flex justify-end">
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href={`${courseHref}/assessments/${assessmentId}/edit`}><Pencil className="size-4" />{t("common.edit")}</Link>
          </Button>
        </div>
      )}
      {assessmentId && <AssessmentResults assessmentId={assessmentId} />}
    </LayoutPage>
  );
}
