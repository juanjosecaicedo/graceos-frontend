"use client";

import { cn } from "cn";
import { ChatMessageMeta } from "./chat-message-meta";
import { ChatMessageQuote } from "./chat-message-quote";
import { ChatSenderName } from "./chat-message-sender";
import type { ChatMessage, ChatSticker } from "../types";

interface Props {
  message: ChatMessage;
  isMine: boolean;
  showSender: boolean;
  isHighlighted: boolean;
  currentUserId: number;
  onJumpTo: (messageId: number) => void;
}

/** Un sticker va sin burbuja, en grande, como en WhatsApp. */
export function ChatStickerBubble({ message, isMine, showSender, isHighlighted, currentUserId, onJumpTo }: Props) {
  const sticker = (message.metadata as { sticker?: ChatSticker } | null)?.sticker;

  return (
    <div
      className={cn(
        "flex min-w-0 max-w-[80%] flex-col gap-1 rounded-2xl p-1 transition-colors duration-300",
        isMine ? "items-end" : "items-start",
        isHighlighted && "bg-primary/20",
      )}
    >
      {showSender ? <ChatSenderName message={message} /> : null}
      {message.reply_to ? (
        <div className="w-60 max-w-full rounded-[14px] bg-muted px-1.5 pt-1.5">
          <ChatMessageQuote quote={message.reply_to} currentUserId={currentUserId} onJumpTo={onJumpTo} />
        </div>
      ) : null}
      {sticker ? (
        // eslint-disable-next-line @next/next/no-img-element -- los stickers vienen del almacenamiento de la API
        <img src={sticker.url} alt={sticker.name} className="size-32 object-contain drop-shadow-sm" loading="lazy" />
      ) : null}
      <div className="rounded-full bg-background/80 px-2 py-0.5 shadow-xs">
        <ChatMessageMeta message={message} isMine={isMine} />
      </div>
    </div>
  );
}
