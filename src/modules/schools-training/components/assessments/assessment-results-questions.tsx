"use client";

import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/context/i18n-context";
import { AssessmentQuestionResult } from "../../types";

/** How often each question was answered correctly; low rates flag confusing questions. */
export function AssessmentResultsQuestions({ questions }: { questions: AssessmentQuestionResult[] }) {
  const { t } = useTranslation();

  return (
    <div className="space-y-3 rounded-xl border p-4">
      <div>
        <h3 className="text-sm font-bold">{t("schools.assessments.results.questions_title")}</h3>
        <p className="text-xs text-muted-foreground">{t("schools.assessments.results.questions_hint")}</p>
      </div>
      {questions.map((q) => (
        <div key={q.question_id} className="space-y-1">
          <div className="flex items-start justify-between gap-3 text-sm">
            <span className="min-w-0">{q.position}. {q.prompt}</span>
            <span className="shrink-0 tabular-nums font-semibold">{q.correct_rate !== null ? `${q.correct_rate}%` : "—"}</span>
          </div>
          <Progress value={q.correct_rate ?? 0} className="h-1.5" />
        </div>
      ))}
    </div>
  );
}
