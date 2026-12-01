"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { AssessmentFormValues } from "../../validations/assessment";
import { AssessmentOptionList } from "./assessment-option-list";

interface Props {
  form: UseFormReturn<AssessmentFormValues>;
  index: number;
  total: number;
  locked: boolean;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
}

/** One question: prompt, options with the correct one, points and explanation. */
export function AssessmentQuestionEditor({ form, index, total, locked, onMove, onRemove }: Props) {
  const { t } = useTranslation();
  const name = `questions.${index}` as const;

  return (
    <div className="rounded-xl border bg-card p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold">{t("schools.assessments.form.question_number", { number: index + 1 })}</span>
        {!locked && (
          <div className="flex gap-1">
            <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label={t("schools.assessments.form.move_up")}><ArrowUp className="size-4" /></Button>
            <Button type="button" variant="ghost" size="icon" disabled={index === total - 1} onClick={() => onMove(index, index + 1)} aria-label={t("schools.assessments.form.move_down")}><ArrowDown className="size-4" /></Button>
            <Button type="button" variant="ghost" size="icon" disabled={total === 1} onClick={() => onRemove(index)} aria-label={t("schools.assessments.form.remove_question")}><Trash2 className="size-4 text-destructive" /></Button>
          </div>
        )}
      </div>
      <Controller control={form.control} name={`${name}.prompt`} render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={`${name}.prompt`}>{t("schools.assessments.form.prompt")} *</FieldLabel>
          <Textarea id={`${name}.prompt`} rows={2} {...field} disabled={locked} placeholder={t("schools.assessments.form.prompt_placeholder")} aria-invalid={fieldState.invalid} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
      <AssessmentOptionList form={form} index={index} disabled={locked} />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_120px]">
        <Controller control={form.control} name={`${name}.explanation`} render={({ field }) => (
          <Field>
            <FieldLabel htmlFor={`${name}.explanation`}>{t("schools.assessments.form.explanation")}</FieldLabel>
            <Textarea id={`${name}.explanation`} rows={2} {...field} disabled={locked} placeholder={t("schools.assessments.form.explanation_placeholder")} />
          </Field>
        )} />
        <Controller control={form.control} name={`${name}.points`} render={({ field }) => (
          <Field>
            <FieldLabel htmlFor={`${name}.points`}>{t("schools.assessments.form.points")}</FieldLabel>
            <Input id={`${name}.points`} type="number" min={1} max={20} value={field.value} disabled={locked} onChange={(e) => field.onChange(Number(e.target.value))} />
          </Field>
        )} />
      </div>
    </div>
  );
}
