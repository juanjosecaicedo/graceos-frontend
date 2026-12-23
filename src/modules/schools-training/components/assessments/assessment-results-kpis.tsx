"use client"

import { Award, CheckCircle2, Target, Users } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import type { CourseAssessmentResults } from "../../types"

export function AssessmentResultsKpis({ results }: { results: CourseAssessmentResults }) {
  const { t } = useTranslation()
  const passRate = results.members_count
    ? Math.round((results.passed_count / results.members_count) * 100)
    : null

  return (
    <StatCardsGrid skeletonCount={4}>
      <StatCard
        icon={Users}
        label={t("schools.assessments.results.members")}
        value={results.members_count}
      />
      <StatCard
        icon={CheckCircle2}
        label={t("schools.assessments.results.passed")}
        value={results.passed_count}
        highlight={passRate !== null ? `${passRate}%` : undefined}
        tone="positive"
      />
      <StatCard
        icon={Award}
        label={t("schools.assessments.results.average")}
        value={results.average_best_score !== null ? `${results.average_best_score}%` : "—"}
      />
      <StatCard
        icon={Target}
        label={t("schools.assessments.results.passing_score")}
        value={`${results.passing_score}%`}
      />
    </StatCardsGrid>
  )
}
