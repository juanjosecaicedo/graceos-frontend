"use client";

import { cn } from "cn";
import { ChatAttachmentList } from "./chat-attachment-preview";
import { ChatFormattedText } from "./chat-formatted-text";
import { ChatMessageMeta } from "./chat-message-meta";
import { ChatMessageQuote } from "./chat-message-quote";
import { ChatPollCard } from "./chat-poll-card";
import { ChatSenderLabel, ChatSenderName } from "./chat-message-sender";
import { ChatStickerBubble } from "./chat-sticker-bubble";
import type { MessageRow } from "../utils/message-rows";

interface Props {
  row: MessageRow;
  isMine: boolean;
  showSender: boolean;
  isHighlighted: boolean;
  currentUserId: number;
  onJumpTo: (messageId: number) => void;
}

export function ChatMessageBubble({
  row, isMine, showSender, isHighlighted, currentUserId, onJumpTo,
}: Props) {
  const { message, is_first, is_last } = row;
  if (message.type === "sticker") {
    return <ChatStickerBubble message={message} isMine={isMine} showSender={showSender && is_first}
      isHighlighted={isHighlighted} currentUserId={currentUserId} onJumpTo={onJumpTo} />;
  }

  return (
    <div
      className={cn(
        "min-w-0 max-w-full rounded-[18px] px-3 py-2 text-foreground transition-colors duration-300",
        isMine ? "bg-primary/15 dark:bg-primary/40" : "bg-muted",
        isMine && !is_first && "rounded-tr-md",
        isMine && (is_last ? "rounded-br-[4px]" : "rounded-br-md"),
        !isMine && !is_first && "rounded-tl-md",
        !isMine && (is_last ? "rounded-bl-[4px]" : "rounded-bl-md"),
        isHighlighted && "bg-primary/30 dark:bg-primary/70",
      )}
    >
      {showSender && is_first ? <ChatSenderName message={message} /> : null}
      {isMine && is_first && message.sender_label ? (
        <p className="mb-1 text-right"><ChatSenderLabel label={message.sender_label} /></p>
      ) : null}

      {message.reply_to ? (
        <ChatMessageQuote quote={message.reply_to} currentUserId={currentUserId} onJumpTo={onJumpTo} />
      ) : null}

      {message.attachments?.length ? <ChatAttachmentList attachments={message.attachments} /> : null}

      <div className="flex flex-wrap items-end justify-end gap-x-2.5">
        {message.poll ? <ChatPollCard message={message} poll={message.poll} /> : message.body ? (
          <ChatFormattedText text={message.body} mentions={message.mentions} className="mr-auto text-[15px] leading-relaxed" />
        ) : null}
        <ChatMessageMeta message={message} isMine={isMine} />
      </div>
    </div>
  );
}
