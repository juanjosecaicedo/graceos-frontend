"use client";

import { Controller, UseFormReturn, useWatch } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Field, FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { DailyChallengeFormValues, OPTION_LETTERS } from "../../validations";

interface Props {
  form: UseFormReturn<DailyChallengeFormValues>;
  correctLocked: boolean;
}

/** Four answer inputs; the radio beside each one marks the correct answer. */
export function ChallengeOptionsField({ form, correctLocked }: Props) {
  const { t } = useTranslation();
  const correct = useWatch({ control: form.control, name: "correct_index" });

  return (
    <FieldSet>
      <FieldLegend variant="label">{t("daily_challenges.form.options_label")}</FieldLegend>
      <Controller
        control={form.control}
        name="correct_index"
        render={({ field }) => (
          <RadioGroup
            value={String(field.value)}
            onValueChange={(v) => field.onChange(Number(v))}
            disabled={correctLocked}
            className="gap-2"
          >
            {OPTION_LETTERS.map((letter, index) => (
              <Controller
                key={letter}
                control={form.control}
                name={`options.${index}`}
                render={({ field: option, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <div
                      className={cn(
                        "flex items-center gap-3 rounded-lg p-2",
                        correct === index && "bg-primary/5 ring-1 ring-primary/30",
                      )}
                    >
                      <RadioGroupItem
                        value={String(index)}
                        id={`correct-${index}`}
                        aria-label={t("daily_challenges.form.mark_correct", { letter })}
                      />
                      <span className="w-5 text-sm font-semibold text-muted-foreground">{letter}</span>
                      <Input
                        {...option}
                        aria-label={t("daily_challenges.form.option_aria", { letter })}
                        placeholder={t("daily_challenges.form.option_placeholder", { letter })}
                        aria-invalid={fieldState.invalid}
                      />
                      {correct === index && <Badge>{t("daily_challenges.form.correct_badge")}</Badge>}
                    </div>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            ))}
          </RadioGroup>
        )}
      />
      <FieldDescription>
        {correctLocked ? t("daily_challenges.form.correct_locked") : t("daily_challenges.form.correct_hint")}
      </FieldDescription>
    </FieldSet>
  );
}
