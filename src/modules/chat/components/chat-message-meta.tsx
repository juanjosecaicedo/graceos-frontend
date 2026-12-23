"use client";

import { CheckCheckIcon } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import { formatMessageTime } from "./chat-time-helper";
import type { ChatMessage } from "../types";

export function ChatMessageMeta({ message, isMine }: { message: ChatMessage; isMine: boolean }) {
  const { t } = useTranslation();

  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] leading-5 text-foreground/65">
      {message.edited_at && !message.is_deleted ? <span>{t("chat.edit.edited")} ·</span> : null}
      {formatMessageTime(message.created_at)}
      {isMine ? (
        <CheckCheckIcon
          role="img"
          aria-label={message.is_read ? t("chat.messages.read") : t("chat.messages.sent")}
          className={cn("size-3.5", message.is_read && "text-sky-600 dark:text-sky-300")}
        />
      ) : null}
    </span>
  );
}
