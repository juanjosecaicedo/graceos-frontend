"use client";

import { useTranslation } from "@/context/i18n-context";
import { ChatAvatar } from "./chat-avatar";
import type { ChatMessage } from "../types";

/** Reserva el espacio en todo el bloque y muestra el avatar solo en el último mensaje. */
export function ChatSenderAvatar({ message, isVisible }: { message: ChatMessage; isVisible: boolean }) {
  return (
    <div className="mr-1.5 w-8 shrink-0 self-end" aria-hidden="true">
      {isVisible ? (
        <ChatAvatar
          name={message.sender?.name}
          avatarUrl={message.sender?.avatar}
          color={message.sender?.color}
        />
      ) : null}
    </div>
  );
}

export function ChatSenderName({ message }: { message: ChatMessage }) {
  const { t } = useTranslation();

  return (
    <p className="mb-0.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-primary">
      {message.sender?.name || t("chat.messages.user_fallback")}
      {message.sender_label ? <ChatSenderLabel label={message.sender_label} /> : null}
    </p>
  );
}

export function ChatSenderLabel({ label }: { label: string }) {
  return (
    <span className="rounded-full bg-background/70 px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
      {label}
    </span>
  );
}
