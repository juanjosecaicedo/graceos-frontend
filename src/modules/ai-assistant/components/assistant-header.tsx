"use client";

import { HistoryIcon, SquarePenIcon, SparklesIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SheetClose } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  showHistory: boolean;
  onToggleHistory: () => void;
  onNew: () => void;
}

export function AssistantHeader({ showHistory, onToggleHistory, onNew }: Props) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-2.5 border-b px-4 py-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <SparklesIcon className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="text-[15px] font-semibold leading-tight">{t("ai.assistant.title")}</h2>
        <p className="truncate text-xs text-muted-foreground">{t("ai.assistant.subtitle")}</p>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onToggleHistory}
        aria-pressed={showHistory}
        aria-label={t("ai.assistant.history.title")}
        className={cn(showHistory && "bg-muted")}
      >
        <HistoryIcon className="size-4" />
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={onNew} aria-label={t("ai.assistant.new_chat")}>
        <SquarePenIcon className="size-4" />
      </Button>
      <SheetClose asChild>
        <Button variant="ghost" size="icon-sm" aria-label={t("ai.assistant.close")}>
          <XIcon className="size-4" />
        </Button>
      </SheetClose>
    </div>
  );
}
