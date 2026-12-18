"use client";

import { ReplyIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { getMessageExcerpt, isMessageMine } from "../utils/message-quote";
import type { ChatMessage } from "../types";

interface Props {
  message: ChatMessage;
  currentUserId: number;
  onCancel: () => void;
}

export function ChatReplyBar({ message, currentUserId, onCancel }: Props) {
  const { t } = useTranslation();
  const title = isMessageMine(message, currentUserId)
    ? t("chat.reply.replying_to_self")
    : t("chat.reply.replying_to", { name: message.sender?.name || t("chat.messages.user_fallback") });

  return (
    <div className="mx-2 mt-2 flex items-center gap-2.5 rounded-xl bg-primary/10 py-1.5 pl-3 dark:bg-primary/25">
      <ReplyIcon className="size-4.5 shrink-0 text-primary dark:text-foreground" aria-hidden="true" />
      <div className="min-w-0 flex-1" aria-live="polite">
        <p className="truncate text-xs font-semibold text-primary dark:text-foreground">{title}</p>
        <p className="truncate text-[13px] text-foreground/75">{getMessageExcerpt(message, t)}</p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onCancel}
        aria-label={t("chat.reply.cancel")}
        className="size-11 shrink-0 text-muted-foreground hover:text-foreground"
      >
        <XIcon className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
