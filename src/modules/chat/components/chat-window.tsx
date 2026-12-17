"use client";

import { MessagesSquareIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { ChatConversationPane } from "./chat-conversation-pane";
import type { Conversation } from "../types";

interface ChatWindowProps {
  conversation: Conversation | null;
  isOnlineUser: (userId: number) => boolean;
  onBack?: () => void;
  backClassName?: string;
}

export function ChatWindow({ conversation, isOnlineUser, onBack, backClassName }: ChatWindowProps) {
  const { t } = useTranslation();

  if (!conversation) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
        <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <MessagesSquareIcon className="size-7" aria-hidden="true" />
        </div>
        <h3 className="text-base font-semibold text-foreground">{t("chat.window.empty_title")}</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{t("chat.window.empty_desc")}</p>
      </div>
    );
  }

  // La clave reinicia borrador, adjuntos, respuesta y scroll al cambiar de conversación.
  return (
    <ChatConversationPane
      key={conversation.id}
      conversation={conversation}
      isOnlineUser={isOnlineUser}
      onBack={onBack}
      backClassName={backClassName}
    />
  );
}
