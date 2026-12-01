"use client";

import { Controller, useFieldArray, UseFormReturn, useWatch } from "react-hook-form";
import { Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { FieldError } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { AssessmentFormValues, MAX_OPTIONS, MIN_OPTIONS, OPTION_LETTERS } from "../../validations/assessment";

interface Props {
  form: UseFormReturn<AssessmentFormValues>;
  index: number;
  disabled: boolean;
}

/** Options A–F of one question; the radio marks the single correct answer. */
export function AssessmentOptionList({ form, index, disabled }: Props) {
  const { t } = useTranslation();
  const { fields, append, remove } = useFieldArray({ control: form.control, name: `questions.${index}.options` });
  const correct = useWatch({ control: form.control, name: `questions.${index}.correct_index` });

  const removeOption = (i: number) => {
    remove(i);
    if (correct >= i && correct > 0) form.setValue(`questions.${index}.correct_index`, correct - 1);
  };

  return (
    <Controller control={form.control} name={`questions.${index}.correct_index`} render={({ field, fieldState }) => (
      <div className="space-y-2">
        <RadioGroup value={String(field.value)} onValueChange={(v) => field.onChange(Number(v))} disabled={disabled} className="gap-2">
          {fields.map((option, i) => (
            <Controller key={option.id} control={form.control} name={`questions.${index}.options.${i}.text`} render={({ field: text, fieldState: textState }) => (
              <div>
                <div className={cn("flex items-center gap-3 rounded-lg p-2", field.value === i && "bg-primary/5 ring-1 ring-primary/30")}>
                  <RadioGroupItem value={String(i)} aria-label={t("schools.assessments.form.mark_correct", { letter: OPTION_LETTERS[i] })} />
                  <span className="w-5 text-sm font-semibold text-muted-foreground">{OPTION_LETTERS[i]}</span>
                  <Input {...text} disabled={disabled} placeholder={t("schools.assessments.form.option_placeholder", { letter: OPTION_LETTERS[i] })} aria-invalid={textState.invalid} />
                  {field.value === i && <Badge>{t("schools.assessments.form.correct")}</Badge>}
                  {!disabled && fields.length > MIN_OPTIONS && (
                    <Button type="button" variant="ghost" size="icon" onClick={() => removeOption(i)} aria-label={t("schools.assessments.form.remove_option")}>
                      <X className="size-4" />
                    </Button>
                  )}
                </div>
                {textState.invalid && <FieldError errors={[textState.error]} />}
              </div>
            )} />
          ))}
        </RadioGroup>
        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        {!disabled && fields.length < MAX_OPTIONS && (
          <Button type="button" variant="ghost" size="sm" onClick={() => append({ text: "" })} className="gap-1.5">
            <Plus className="size-4" />
            {t("schools.assessments.form.add_option")}
          </Button>
        )}
      </div>
    )} />
  );
}
