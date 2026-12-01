"use client";

import { useState } from "react";
import { usePermissions } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import { useCourseAssessmentResults } from "../../hooks/useAssessmentsQueries";
import { useAssessmentsMutations } from "../../hooks/useAssessmentsMutations";
import { AssessmentMemberResult } from "../../types";
import { CourseDeleteDialog } from "../detail/course-delete-dialog";
import { AssessmentResultsKpis } from "./assessment-results-kpis";
import { AssessmentResultsMembers } from "./assessment-results-members";
import { AssessmentResultsQuestions } from "./assessment-results-questions";

/** Grades of an evaluation: KPIs, members and the correct rate of each question. */
export function AssessmentResults({ assessmentId }: { assessmentId: string }) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const { data, isLoading } = useCourseAssessmentResults(assessmentId);
  const { resetAttempt } = useAssessmentsMutations();
  const [resetting, setResetting] = useState<AssessmentMemberResult | null>(null);
  const results = data?.data;

  if (isLoading || !results) return <p className="p-8 text-center text-sm text-muted-foreground">{t("common.loading")}</p>;

  return (
    <div className="space-y-6">
      <AssessmentResultsKpis results={results} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <AssessmentResultsMembers members={results.members} canReset={hasPermission(PERMISSIONS.COURSE_ASSESSMENTS.EDIT)} onReset={setResetting} />
        <AssessmentResultsQuestions questions={results.questions} />
      </div>
      <CourseDeleteDialog
        open={resetting !== null}
        onOpenChange={(o) => !o && setResetting(null)}
        title={t("schools.assessments.results.reset_title")}
        description={t("schools.assessments.results.reset_description", { name: resetting?.member_name ?? "" })}
        onConfirm={async () => {
          if (resetting) await resetAttempt.mutateAsync({ id: assessmentId, attemptId: resetting.last_attempt_id }).catch(() => undefined);
          setResetting(null);
        }}
        isLoading={resetAttempt.isPending}
      />
    </div>
  );
}
