"use client";

import { UploadIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { getConversationTitle } from "../utils/conversation-display";
import type { Conversation } from "../types";

export function ChatDropOverlay({ conversation }: { conversation: Conversation }) {
  const { t } = useTranslation();
  const name = getConversationTitle(conversation, t("chat.messages.conversation"));

  return (
    <div className="pointer-events-none absolute inset-2.5 z-30 flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-primary bg-background p-6 text-center">
      <UploadIcon className="mb-2 size-10 text-primary" strokeWidth={1.6} aria-hidden="true" />
      <p className="text-xl font-semibold text-foreground">{t("chat.drop.title")}</p>
      <p className="text-sm text-muted-foreground">{t("chat.drop.description", { name })}</p>
    </div>
  );
}
