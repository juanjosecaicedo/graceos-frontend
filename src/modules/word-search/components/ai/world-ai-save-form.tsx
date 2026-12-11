"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { WorldAiSaveValues, createWorldAiSaveSchema } from "../../validations";
import { SuggestedStars } from "../shared/suggested-stars";

interface Props {
  defaultTitle: string;
  suggestedStars: number;
  count: number;
  isPending: boolean;
  onSubmit: (values: WorldAiSaveValues) => void;
}

/** Name of the new world and stars to enter it; the levels kept are saved with it as a draft. */
export function WorldAiSaveForm({ defaultTitle, suggestedStars, count, isPending, onSubmit }: Props) {
  const { t } = useTranslation();
  const form = useForm<WorldAiSaveValues>({
    resolver: zodResolver(createWorldAiSaveSchema(t)),
    defaultValues: { title: defaultTitle, stars_required: suggestedStars },
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-wrap items-end gap-3 rounded-xl border p-4">
      <Controller control={form.control} name="title" render={({ field }) => (
        <Field className="min-w-56 flex-1">
          <FieldLabel htmlFor="ai-world-title">{t("word_search.form.world_title_label")}</FieldLabel>
          <Input id="ai-world-title" {...field} />
        </Field>
      )} />
      <Controller control={form.control} name="stars_required" render={({ field }) => (
        <Field className="w-56">
          <FieldLabel htmlFor="ai-world-stars">{t("word_search.form.stars_label")}</FieldLabel>
          <Input id="ai-world-stars" type="number" min={0} value={field.value} onChange={(e) => field.onChange(Number(e.target.value) || 0)} />
          <SuggestedStars suggested={suggestedStars} current={field.value} onUse={field.onChange} />
        </Field>
      )} />
      <Button type="submit" disabled={isPending || count === 0}>
        {t("word_search.ai.save", { count })}
      </Button>
    </form>
  );
}
