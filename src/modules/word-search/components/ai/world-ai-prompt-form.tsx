"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { AI_MAX_LEVELS, WorldAiFormValues, createWorldAiSchema } from "../../validations";
import { WorldAiDifficultyField } from "./world-ai-difficulty-field";

interface Props {
  isRunning: boolean;
  onSubmit: (values: WorldAiFormValues) => void;
}

/** What the new world is about and how many levels to propose. */
export function WorldAiPromptForm({ isRunning, onSubmit }: Props) {
  const { t } = useTranslation();
  const form = useForm<WorldAiFormValues>({
    resolver: zodResolver(createWorldAiSchema(t)),
    defaultValues: { topic: "", count: 15, difficulty: "auto", instructions: "" },
  });

  return (
    <Card className="h-fit">
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Controller control={form.control} name="topic" render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="ai-topic">{t("word_search.ai.topic_label")} *</FieldLabel>
              <Input id="ai-topic" {...field} placeholder={t("word_search.ai.topic_placeholder")} aria-invalid={fieldState.invalid} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )} />
          <Controller control={form.control} name="count" render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="ai-count">{t("word_search.ai.count_label")}</FieldLabel>
              <Input
                id="ai-count" type="number" min={1} max={AI_MAX_LEVELS} value={field.value}
                onChange={(e) => field.onChange(Math.min(AI_MAX_LEVELS, Math.max(1, Number(e.target.value) || 1)))}
              />
            </Field>
          )} />
          <WorldAiDifficultyField control={form.control} />
          <Controller control={form.control} name="instructions" render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="ai-instructions">{t("word_search.ai.instructions_label")}</FieldLabel>
              <Textarea id="ai-instructions" rows={3} {...field} placeholder={t("word_search.ai.instructions_placeholder")} />
              <FieldDescription>{t("word_search.ai.instructions_hint")}</FieldDescription>
            </Field>
          )} />
          <Button type="submit" disabled={isRunning}>
            <Sparkles data-icon="inline-start" />
            {isRunning ? t("word_search.ai.generating") : t("word_search.ai.generate")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
