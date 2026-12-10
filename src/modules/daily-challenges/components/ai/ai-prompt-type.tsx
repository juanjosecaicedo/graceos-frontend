"use client";

import { ChevronDownIcon } from "lucide-react";
import { Controller, UseFormReturn } from "react-hook-form";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { InputGroupButton } from "@/components/ui/input-group";
import { useTranslation } from "@/context/i18n-context";
import { ChallengeAiFormValues } from "../../validations/ai";

const TYPES = ["choice", "passage", "mixed"] as const;

/** Multiple-choice questions, passages to complete, or both alternating day by day. */
export function AiPromptType({ form }: { form: UseFormReturn<ChallengeAiFormValues> }) {
  const { t } = useTranslation();

  return (
    <Controller control={form.control} name="type" render={({ field }) => (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <InputGroupButton size="sm" variant="outline">
            {t(`daily_challenges.type.${field.value}`)}
            <ChevronDownIcon />
          </InputGroupButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-52">
          <DropdownMenuRadioGroup value={field.value} onValueChange={field.onChange}>
            {TYPES.map((type) => (
              <DropdownMenuRadioItem key={type} value={type}>{t(`daily_challenges.type.${type}`)}</DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    )} />
  );
}
