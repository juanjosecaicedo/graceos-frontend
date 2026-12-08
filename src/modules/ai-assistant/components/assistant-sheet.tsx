"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useTranslation } from "@/context/i18n-context";
import { AssistantHeader } from "./assistant-header";
import { AssistantScopeBar } from "./assistant-scope-bar";
import { AssistantHistory } from "./assistant-history";
import { AssistantSession } from "./assistant-session";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** A conversation is identified by an id created here; "resumed" ones load their stored messages. */
const freshSession = () => ({ id: crypto.randomUUID(), resumed: false });

export function AssistantSheet({ open, onOpenChange }: Props) {
  const { t } = useTranslation();
  const [session, setSession] = useState(freshSession);
  const [showHistory, setShowHistory] = useState(false);

  const openConversation = (id: string) => {
    setSession({ id, resumed: true });
    setShowHistory(false);
  };

  const startNew = () => {
    setSession(freshSession());
    setShowHistory(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className="flex h-full flex-col gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        <SheetTitle className="sr-only">{t("ai.assistant.title")}</SheetTitle>
        <SheetDescription className="sr-only">{t("ai.assistant.subtitle")}</SheetDescription>
        <AssistantHeader
          showHistory={showHistory}
          onToggleHistory={() => setShowHistory((value) => !value)}
          onNew={startNew}
        />
        <AssistantScopeBar />
        {showHistory ? (
          <AssistantHistory activeId={session.id} onOpen={openConversation} onDeletedActive={startNew} />
        ) : (
          <AssistantSession key={session.id} conversationId={session.id} resumed={session.resumed} />
        )}
      </SheetContent>
    </Sheet>
  );
}
