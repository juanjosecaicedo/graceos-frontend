"use client";

import { useCallback, useState } from "react";
import { SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useAssistantAccess } from "../hooks/useAssistantAccess";
import { useAssistantShortcut } from "../hooks/useAssistantShortcut";
import { AssistantSheet } from "./assistant-sheet";

/** Header button (⌘J) that opens the data assistant. Only system users with AI configured see it. */
export function AssistantButton() {
  const { t } = useTranslation();
  const { isSystem, isReady } = useAssistantAccess();
  const [open, setOpen] = useState(false);
  const toggle = useCallback(() => setOpen((value) => !value), []);
  useAssistantShortcut(toggle, isSystem && isReady);

  if (!isSystem || !isReady) return null;

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-2 border-primary/40 bg-primary/5 text-primary hover:bg-primary/10 hover:text-primary"
        aria-label={t("ai.assistant.button")}
        aria-keyshortcuts="Meta+J Control+J"
      >
        <SparklesIcon className="size-4" />
        <span className="hidden sm:inline">{t("ai.assistant.button")}</span>
        <kbd className="hidden rounded border border-primary/30 px-1 font-mono text-[10px] md:inline">⌘J</kbd>
      </Button>
      <AssistantSheet open={open} onOpenChange={setOpen} />
    </>
  );
}
