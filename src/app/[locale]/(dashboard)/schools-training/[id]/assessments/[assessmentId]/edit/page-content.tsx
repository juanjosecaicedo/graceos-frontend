"use client";

import { useRouter } from "next/navigation";
import { PERMISSIONS } from "@/lib/permissions";
import { Skeleton } from "@/components/ui/skeleton";
import { AssessmentForm } from "@/modules/schools-training/components/assessments/assessment-form";
import { useAssessmentPageContext } from "@/modules/schools-training/hooks/useAssessmentPageContext";
import { useAssessmentsMutations } from "@/modules/schools-training/hooks/useAssessmentsMutations";
import { useCourseAssessment } from "@/modules/schools-training/hooks/useAssessmentsQueries";
import { LayoutPage } from "../../../../../layoutPage";

export default function EditAssessmentPageContent() {
  const router = useRouter();
  const { courseId, assessmentId, lessons, courseHref, breadcrumbs, t } = useAssessmentPageContext();
  const { data, isLoading } = useCourseAssessment(assessmentId);
  const { update } = useAssessmentsMutations();
  const assessment = data?.data;

  return (
    <LayoutPage
      title={t("schools.assessments.edit.title")}
      description={assessment?.attributes.title}
      permission_view={PERMISSIONS.COURSE_ASSESSMENTS.EDIT}
      backUrl={courseHref}
      breadcrumbs={[...breadcrumbs, { label: t("schools.assessments.edit.breadcrumb") }]}
    >
      {isLoading || !assessment ? (
        <Skeleton className="h-[640px] w-full rounded-xl" />
      ) : (
        <AssessmentForm
          courseId={courseId}
          lessons={lessons}
          initialData={assessment}
          isPending={update.isPending}
          onCancel={() => router.push(courseHref)}
          onSubmit={async (payload) => {
            await update.mutateAsync({ id: assessment.id, data: payload });
            router.push(courseHref);
          }}
        />
      )}
    </LayoutPage>
  );
}
