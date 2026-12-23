"use client";

import { useTranslation } from "@/context/i18n-context";
import { ChatAvatar } from "./chat-avatar";
import { useOpenChatProfile } from "./chat-profile-context";
import type { ChatMessage } from "../types";

/** El perfil se abre solo para miembros: del personal no hay perfil que mostrar. */
function useSenderProfile(message: ChatMessage) {
  const openProfile = useOpenChatProfile();
  const sender = message.sender;
  return openProfile && sender?.type === "member" ? () => openProfile(sender.id) : null;
}

/** Reserva el espacio en todo el bloque y muestra el avatar solo en el último mensaje. */
export function ChatSenderAvatar({ message, isVisible }: { message: ChatMessage; isVisible: boolean }) {
  const { t } = useTranslation();
  const open = useSenderProfile(message);
  const avatar = (
    <ChatAvatar name={message.sender?.name} avatarUrl={message.sender?.avatar} color={message.sender?.color} />
  );

  return (
    <div className="mr-1.5 w-8 shrink-0 self-end">
      {!isVisible ? null : open ? (
        <button
          type="button"
          onClick={open}
          aria-label={t("chat.profile.open", { name: message.sender?.name ?? "" })}
          className="rounded-full focus-visible:outline-2 focus-visible:outline-primary"
        >
          {avatar}
        </button>
      ) : <span aria-hidden="true">{avatar}</span>}
    </div>
  );
}

export function ChatSenderName({ message }: { message: ChatMessage }) {
  const { t } = useTranslation();
  const open = useSenderProfile(message);
  const name = message.sender?.name || t("chat.messages.user_fallback");

  return (
    <p className="mb-0.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-primary">
      {open ? (
        <button type="button" onClick={open} className="font-semibold hover:underline">{name}</button>
      ) : name}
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
