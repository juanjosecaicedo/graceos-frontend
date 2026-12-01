"use client";

import { CheckCheckIcon } from "lucide-react";
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageHeader } from "@/components/ui/message";
import { ChatAvatar } from "./chat-avatar";
import { ChatAttachmentList } from "./chat-attachment-preview";
import { formatMessageTime } from "./chat-time-helper";
import type { ChatMessage } from "../types";

interface Props {
  message: ChatMessage;
  isMine: boolean;
  isFirstInGroup: boolean;
  isLastInGroup: boolean;
  sender: { id?: number; name?: string; avatar?: string | null; color?: string | null } | null;
}

export function ChatMessageBubble({ message, isMine, isFirstInGroup, isLastInGroup, sender }: Props) {
  return (
    <Message align={isMine ? "end" : "start"} className="max-w-[90%] sm:max-w-[78%]">
      {!isMine && isLastInGroup ? (
        <MessageAvatar className="mb-1">
          <ChatAvatar name={sender?.name} avatarUrl={sender?.avatar} color={sender?.color} size="sm" />
        </MessageAvatar>
      ) : !isMine ? (
        <div className="w-8 shrink-0" />
      ) : null}

      <MessageContent className="min-w-0">
        {!isMine && isFirstInGroup ? (
          <MessageHeader className="mb-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-primary/80">
            <span>{sender?.name}</span>
            {message.sender_label ? (
              <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {message.sender_label}
              </span>
            ) : null}
          </MessageHeader>
        ) : isMine && isFirstInGroup && message.sender_label ? (
          <MessageHeader className="mb-0.5 flex justify-end">
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              {message.sender_label}
            </span>
          </MessageHeader>
        ) : null}

        <div
          className={`rounded-2xl px-3.5 py-2 text-sm shadow-xs ${
            isMine
              ? "bg-primary text-primary-foreground rounded-br-xs"
              : "bg-muted text-foreground rounded-bl-xs border border-border/40"
          }`}
        >
          {message.body ? (
            <p className="whitespace-pre-wrap break-words leading-relaxed select-text">{message.body}</p>
          ) : null}

          {message.attachments && message.attachments.length > 0 ? (
            <div className={message.body ? "mt-2" : ""}>
              <ChatAttachmentList attachments={message.attachments} isMine={isMine} />
            </div>
          ) : null}
        </div>

        <MessageFooter className="gap-1 mt-0.5 text-[10px] text-muted-foreground/80">
          <span>{formatMessageTime(message.created_at)}</span>
          {isMine ? (
            <CheckCheckIcon
              className={`size-3.5 ${message.is_read ? "text-sky-500 dark:text-sky-400" : "text-muted-foreground/60"}`}
            />
          ) : null}
        </MessageFooter>
      </MessageContent>
    </Message>
  );
}
