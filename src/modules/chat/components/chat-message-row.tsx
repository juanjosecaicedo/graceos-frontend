"use client";

import { cn } from "cn";
import { MessageScrollerItem } from "@/components/ui/message-scroller";
import { ChatDeletedBubble } from "./chat-deleted-bubble";
import { ChatMessageActions } from "./chat-message-actions";
import { ChatMessageBubble } from "./chat-message-bubble";
import { ChatDaySeparator, ChatNewMessagesSeparator } from "./chat-message-separators";
import { ChatSenderAvatar } from "./chat-message-sender";
import { ChatReactionChips } from "./chat-reaction-chips";
import { useSwipeToReply } from "../hooks/useSwipeToReply";
import { isMessageMine } from "../utils/message-quote";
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
  const { message, starts_day, is_first, is_last } = row;
  const isMine = isMessageMine(message, currentUserId);
  const showSender = conversation.type !== "direct" && !isMine;
  const swipe = useSwipeToReply(() => {
    if (!message.is_deleted) onReply(message);
  });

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
          {message.is_deleted ? <ChatDeletedBubble message={message} isMine={isMine} /> : (
            <div className={cn("flex min-w-0 max-w-[80%] flex-col @2xl:max-w-[68%]", isMine ? "items-end" : "items-start")}>
              <ChatMessageBubble row={row} isMine={isMine} showSender={showSender}
                isHighlighted={isHighlighted} currentUserId={currentUserId} onJumpTo={onJumpTo} />
              <ChatReactionChips message={message} conversationId={conversation.id} />
            </div>
          )}
          <ChatMessageActions message={message} conversationId={conversation.id} onReply={onReply} />
        </div>
      )}
    </MessageScrollerItem>
  );
}
