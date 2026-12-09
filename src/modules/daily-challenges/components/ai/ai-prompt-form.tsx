"use client";

import { useRef } from "react";
import { addDays, format } from "date-fns";
import { ArrowUpIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FieldError } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { ChallengeAiInput } from "../../types";
import { ChallengeAiFormValues, createChallengeAiSchema } from "../../validations/ai";
import { AiPromptOptions } from "./ai-prompt-options";
import { AiPromptScope } from "./ai-prompt-scope";
import { AiTopicSuggestions } from "./ai-topic-suggestions";

interface Props {
  isSystem: boolean;
  isBusy: boolean;
  /** Competition questions have no church scope: the competition decides it. */
  hideScope?: boolean;
  onSubmit: (input: ChallengeAiInput) => void;
}

/** AI Elements "Prompt Input" + "Suggestion": the admin describes the topic and the batch. */
export function AiPromptForm({ isSystem, isBusy, hideScope = false, onSubmit }: Props) {
  const { t } = useTranslation();
  const formRef = useRef<HTMLFormElement>(null);
  const form = useForm<ChallengeAiFormValues>({
    resolver: zodResolver(createChallengeAiSchema(t)),
    defaultValues: {
      topic: "",
      count: 5,
      difficulty: "mixed",
      type: "choice",
      start_date: format(addDays(new Date(), 1), "yyyy-MM-dd"),
      is_global: isSystem || hideScope,
      church_id: null,
    },
  });

  const submit = form.handleSubmit(({ is_global, church_id, ...rest }) =>
    onSubmit({ ...rest, church_id: is_global ? null : church_id ?? null }),
  );

  return (
    <form ref={formRef} onSubmit={submit} className="flex flex-col gap-3">
      {!hideScope && <AiPromptScope form={form} isSystem={isSystem} />}
      <AiTopicSuggestions
        disabled={isBusy}
        onPick={(topic) => form.setValue("topic", topic, { shouldValidate: true })}
      />
      <Controller control={form.control} name="topic" render={({ field, fieldState }) => (
        <div className="flex flex-col gap-1.5">
          <InputGroup>
            <InputGroupTextarea
              {...field}
              rows={3}
              aria-invalid={fieldState.invalid}
              aria-label={t("daily_challenges.ai.prompt.label")}
              placeholder={t("daily_challenges.ai.prompt.placeholder")}
              className="min-h-20 p-3"
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  formRef.current?.requestSubmit();
                }
              }}
            />
            <InputGroupAddon align="block-end" className="flex-wrap">
              <AiPromptOptions form={form} />
              <InputGroupButton
                type="submit"
                size="icon-sm"
                variant="default"
                className="ml-auto rounded-full"
                disabled={isBusy}
                aria-label={t("daily_challenges.ai.prompt.submit")}
              >
                {isBusy ? <Spinner /> : <ArrowUpIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </div>
      )} />
    </form>
  );
}
