"use client";

import { useTranslation } from "@/context/i18n-context";
import { CourseAssessmentResults } from "../../types";

/** Members who took it, how many passed and the average best score. */
export function AssessmentResultsKpis({ results }: { results: CourseAssessmentResults }) {
  const { t } = useTranslation();
  const passRate = results.members_count ? Math.round((results.passed_count / results.members_count) * 100) : null;
  const items = [
    { label: t("schools.assessments.results.members"), value: String(results.members_count) },
    { label: t("schools.assessments.results.passed"), value: `${results.passed_count}${passRate !== null ? ` · ${passRate}%` : ""}` },
    { label: t("schools.assessments.results.average"), value: results.average_best_score !== null ? `${results.average_best_score}%` : "—" },
    { label: t("schools.assessments.results.passing_score"), value: `${results.passing_score}%` },
  ];

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="bg-card p-4">
          <p className="text-xs text-muted-foreground">{item.label}</p>
          <p className="text-2xl font-bold tabular-nums">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
