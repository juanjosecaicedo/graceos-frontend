"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FieldSeparator } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { CourseAssessmentResource, CourseLessonResource, SaveCourseAssessmentData } from "../../types";
import { AssessmentFormValues, createAssessmentSchema } from "../../validations/assessment";
import { toAssessmentFormValues, toAssessmentPayload } from "./assessment-form-mapper";
import { AssessmentQuestionsField } from "./assessment-questions-field";
import { AssessmentSettingsFields } from "./assessment-settings-fields";
import { AssessmentToggleFields } from "./assessment-toggle-fields";

interface Props {
  courseId: number;
  lessons: CourseLessonResource[];
  initialData?: CourseAssessmentResource;
  defaultLessonId?: number | null;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (data: SaveCourseAssessmentData) => Promise<void>;
}

/** Create or edit an evaluation: where it goes, its rules and its A–D questions. */
export function AssessmentForm({ courseId, lessons, initialData, defaultLessonId, isPending, onCancel, onSubmit }: Props) {
  const { t } = useTranslation();
  const locked = Boolean(initialData?.attributes.questions_locked);
  const defaultValues = useMemo(
    () => toAssessmentFormValues(initialData, defaultLessonId),
    // Only on first render: later changes come from the user.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialData?.id],
  );
  const form = useForm<AssessmentFormValues>({ resolver: zodResolver(createAssessmentSchema(t)), defaultValues });

  return (
    <form onSubmit={form.handleSubmit((v) => onSubmit(toAssessmentPayload(v, courseId, locked)))} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <Card className="order-2 xl:order-1">
        <CardContent>
          <AssessmentQuestionsField form={form} locked={locked} />
        </CardContent>
      </Card>
      <Card className="order-1 xl:order-2 h-fit xl:sticky xl:top-4">
        <CardContent className="flex flex-col gap-5">
          <AssessmentSettingsFields form={form} lessons={lessons} />
          <FieldSeparator />
          <AssessmentToggleFields form={form} />
          <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
            <Button type="submit" disabled={isPending}>
              {initialData ? t("schools.assessments.form.submit_update") : t("schools.assessments.form.submit_create")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
