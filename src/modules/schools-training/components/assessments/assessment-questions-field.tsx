"use client";

import { useFieldArray, UseFormReturn } from "react-hook-form";
import { Lock, Plus } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { AssessmentFormValues, emptyQuestion } from "../../validations/assessment";
import { AssessmentQuestionEditor } from "./assessment-question-editor";

interface Props {
  form: UseFormReturn<AssessmentFormValues>;
  locked: boolean;
}

/** The list of questions; locked once members submitted attempts. */
export function AssessmentQuestionsField({ form, locked }: Props) {
  const { t } = useTranslation();
  const { fields, append, remove, move } = useFieldArray({ control: form.control, name: "questions" });
  const error = form.formState.errors.questions;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-bold">{t("schools.assessments.form.questions_title")}</h3>
          <p className="text-xs text-muted-foreground">{t("schools.assessments.form.questions_hint", { count: fields.length })}</p>
        </div>
      </div>
      {locked && (
        <Alert>
          <Lock className="size-4" />
          <AlertDescription>{t("schools.assessments.form.questions_locked")}</AlertDescription>
        </Alert>
      )}
      {fields.map((q, i) => (
        <AssessmentQuestionEditor key={q.id} form={form} index={i} total={fields.length} locked={locked} onMove={move} onRemove={remove} />
      ))}
      {error?.root?.message && <FieldError errors={[error.root]} />}
      {error?.message && <FieldError errors={[{ message: error.message }]} />}
      {!locked && (
        <Button type="button" variant="outline" onClick={() => append(emptyQuestion())} className="w-full gap-1.5 border-dashed">
          <Plus className="size-4" />
          {t("schools.assessments.form.add_question")}
        </Button>
      )}
    </div>
  );
}
