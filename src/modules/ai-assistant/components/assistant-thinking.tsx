"use client";

import { Loader2Icon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

export function AssistantThinking() {
  const { t } = useTranslation();

  return (
    <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
      <Loader2Icon className="size-4 animate-spin" /> {t("ai.assistant.thinking")}
    </p>
  );
}
