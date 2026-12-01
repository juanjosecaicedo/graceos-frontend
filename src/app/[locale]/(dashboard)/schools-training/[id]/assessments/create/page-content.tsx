"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { PERMISSIONS } from "@/lib/permissions";
import { AssessmentForm } from "@/modules/schools-training/components/assessments/assessment-form";
import { useAssessmentPageContext } from "@/modules/schools-training/hooks/useAssessmentPageContext";
import { useAssessmentsMutations } from "@/modules/schools-training/hooks/useAssessmentsMutations";
import { LayoutPage } from "../../../../layoutPage";

export default function CreateAssessmentPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { courseId, lessons, courseHref, breadcrumbs, t } = useAssessmentPageContext();
  const { create } = useAssessmentsMutations();
  const lesson = Number(searchParams.get("lesson"));

  return (
    <LayoutPage
      title={t("schools.assessments.create.title")}
      description={t("schools.assessments.create.description")}
      permission_view={PERMISSIONS.COURSE_ASSESSMENTS.CREATE}
      backUrl={courseHref}
      breadcrumbs={[...breadcrumbs, { label: t("schools.assessments.create.breadcrumb") }]}
    >
      <AssessmentForm
        courseId={courseId}
        lessons={lessons}
        defaultLessonId={Number.isInteger(lesson) && lesson > 0 ? lesson : null}
        isPending={create.isPending}
        onCancel={() => router.push(courseHref)}
        onSubmit={async (data) => {
          await create.mutateAsync(data);
          router.push(courseHref);
        }}
      />
    </LayoutPage>
  );
}
