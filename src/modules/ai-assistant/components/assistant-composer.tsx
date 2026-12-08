"use client";

import type { ChatStatus } from "ai";
import { PromptInput, PromptInputFooter, PromptInputSubmit, PromptInputTextarea } from "@/components/ai-elements/prompt-input";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  status: ChatStatus;
  onSubmit: (text: string) => void;
  onStop: () => void;
}

export function AssistantComposer({ status, onSubmit, onStop }: Props) {
  const { t } = useTranslation();
  const busy = status === "submitted" || status === "streaming";

  return (
    <div className="flex flex-col gap-2 border-t px-4 pt-3 pb-3">
      <PromptInput onSubmit={(text) => !busy && onSubmit(text)}>
        <PromptInputTextarea
          placeholder={t("ai.assistant.composer.placeholder")}
          aria-label={t("ai.assistant.composer.placeholder")}
          autoFocus
        />
        <PromptInputFooter>
          <span className="text-[11px] text-muted-foreground">{t("ai.assistant.composer.hint")}</span>
          <PromptInputSubmit
            status={status}
            onStop={onStop}
            sendLabel={t("ai.assistant.composer.send")}
            stopLabel={t("ai.assistant.composer.stop")}
          />
        </PromptInputFooter>
      </PromptInput>
      <p className="text-center text-[11px] text-muted-foreground">{t("ai.assistant.disclaimer")}</p>
    </div>
  );
}
