"use client";

import { ReplyIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { MessageScrollerItem } from "@/components/ui/message-scroller";
import { useTranslation } from "@/context/i18n-context";
import { ChatMessageBubble } from "./chat-message-bubble";
import { ChatDaySeparator, ChatNewMessagesSeparator } from "./chat-message-separators";
import { ChatSenderAvatar } from "./chat-message-sender";
import { useSwipeToReply } from "../hooks/useSwipeToReply";
import { getMessageExcerpt, isMessageMine } from "../utils/message-quote";
import type { MessageRow } from "../utils/message-rows";
import type { ChatMessage, Conversation } from "../types";

interface Props {
  row: MessageRow;
  conversation: Conversation;
  currentUserId: number;
  hasDivider: boolean;
  isHighlighted: boolean;
  onReply: (message: ChatMessage) => void;
  onJumpTo: (messageId: number) => void;
}

export function ChatMessageRow({
  row, conversation, currentUserId, hasDivider, isHighlighted, onReply, onJumpTo,
}: Props) {
  const { t } = useTranslation();
  const { message, starts_day, is_first, is_last } = row;
  const isMine = isMessageMine(message, currentUserId);
  const showSender = conversation.type !== "direct" && !isMine;
  const swipe = useSwipeToReply(() => onReply(message));

  return (
    <MessageScrollerItem messageId={String(message.id)} className="[contain-intrinsic-size:auto_3rem]">
      {starts_day ? <ChatDaySeparator date={message.created_at} /> : null}
      {hasDivider ? <ChatNewMessagesSeparator /> : null}

      {message.type === "system" ? (
        <p className="mx-auto my-2 w-fit max-w-[85%] rounded-full bg-muted px-3 py-1 text-center text-xs text-muted-foreground">
          {message.body}
        </p>
      ) : (
        <div
          {...swipe}
          className={cn(
            "group/row flex touch-pan-y items-center gap-0.5",
            is_first ? "pt-3" : "pt-[3px]",
            isMine && "flex-row-reverse",
          )}
        >
          {showSender ? <ChatSenderAvatar message={message} isVisible={is_last} /> : null}
          <ChatMessageBubble
            row={row}
            isMine={isMine}
            showSender={showSender}
            isHighlighted={isHighlighted}
            currentUserId={currentUserId}
            onJumpTo={onJumpTo}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onReply(message)}
            title={t("chat.reply.action")}
            aria-label={t("chat.reply.action_for", { text: getMessageExcerpt(message, t) })}
            className="-my-1 size-9 shrink-0 rounded-full text-muted-foreground opacity-0 transition-opacity group-hover/row:opacity-100 hover:text-primary focus-visible:opacity-100 pointer-coarse:size-11 pointer-coarse:opacity-100"
          >
            <ReplyIcon className="size-4.5" aria-hidden="true" />
          </Button>
        </div>
      )}
    </MessageScrollerItem>
  );
}
