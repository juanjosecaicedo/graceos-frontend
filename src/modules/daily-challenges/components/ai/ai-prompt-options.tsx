"use client";

import { CalendarIcon, ChevronDownIcon } from "lucide-react";
import { Controller, UseFormReturn } from "react-hook-form";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroupButton } from "@/components/ui/input-group";
import { useTranslation } from "@/context/i18n-context";
import { AI_MAX_COUNT, ChallengeAiFormValues } from "../../validations/ai";
import { AiPromptType } from "./ai-prompt-type";

const DIFFICULTIES = ["mixed", "easy", "medium", "hard"] as const;
const COUNTS = Array.from({ length: AI_MAX_COUNT }, (_, i) => i + 1);

/** Footer of the prompt input: what kind, how many, which difficulty and from which day. */
export function AiPromptOptions({ form }: { form: UseFormReturn<ChallengeAiFormValues> }) {
  const { t } = useTranslation();

  return (
    <>
      <AiPromptType form={form} />
      <Controller control={form.control} name="count" render={({ field }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <InputGroupButton size="sm" variant="outline">
              {t("daily_challenges.ai.prompt.count", { count: field.value })}
              <ChevronDownIcon />
            </InputGroupButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t("daily_challenges.ai.prompt.count_label")}</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={String(field.value)} onValueChange={(v) => field.onChange(Number(v))}>
                {COUNTS.map((n) => (
                  <DropdownMenuRadioItem key={n} value={String(n)}>{n}</DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )} />

      <Controller control={form.control} name="difficulty" render={({ field }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <InputGroupButton size="sm" variant="outline">
              <span className="text-muted-foreground">{t("daily_challenges.form.difficulty_label")}</span>
              {t(`daily_challenges.ai.difficulty.${field.value}`)}
              <ChevronDownIcon />
            </InputGroupButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            <DropdownMenuRadioGroup value={field.value} onValueChange={field.onChange}>
              {DIFFICULTIES.map((d) => (
                <DropdownMenuRadioItem key={d} value={d}>{t(`daily_challenges.ai.difficulty.${d}`)}</DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      )} />

      <Controller control={form.control} name="start_date" render={({ field }) => (
        <label className="flex h-8 items-center gap-1.5 rounded-md border px-2 text-sm text-muted-foreground">
          <CalendarIcon className="size-4" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">{t("daily_challenges.ai.prompt.from")}</span>
          <input
            type="date"
            className="bg-transparent text-foreground outline-none"
            aria-label={t("daily_challenges.ai.prompt.from")}
            {...field}
          />
        </label>
      )} />
    </>
  );
}
