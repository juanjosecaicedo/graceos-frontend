"use client";

import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import { getQuoteExcerpt, isMessageMine } from "../utils/message-quote";
import type { ChatReply } from "../types";

interface Props {
  quote: ChatReply;
  currentUserId: number;
  onJumpTo: (messageId: number) => void;
}

export function ChatMessageQuote({ quote, currentUserId, onJumpTo }: Props) {
  const { t } = useTranslation();
  const name = isMessageMine(quote, currentUserId)
    ? t("chat.reply.you")
    : quote.sender?.name || t("chat.messages.user_fallback");

  return (
    <button
      type="button"
      disabled={quote.is_deleted}
      onClick={() => onJumpTo(quote.id)}
      aria-label={t("chat.reply.go_to_original", { name })}
      className="mb-1.5 block min-h-11 w-full rounded-[10px] bg-foreground/7 px-2.5 py-1.5 text-left transition-colors enabled:hover:bg-foreground/12 dark:bg-background/30"
    >
      <span className="block text-xs font-semibold text-primary dark:text-foreground">{name}</span>
      <span
        className={cn(
          "line-clamp-2 text-[13px] leading-snug wrap-anywhere text-foreground/75",
          quote.is_deleted && "italic",
        )}
      >
        {getQuoteExcerpt(quote, t)}
      </span>
    </button>
  );
}
