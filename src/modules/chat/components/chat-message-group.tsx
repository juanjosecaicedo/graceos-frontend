"use client";

import { MessageScrollerItem } from "@/components/ui/message-scroller";
import { MessageGroup } from "@/components/ui/message";
import { useTranslation } from "@/context/i18n-context";
import { ChatMessageBubble } from "./chat-message-bubble";
import type { ChatMessage, ChatUser } from "../types";

export interface GroupedMessages {
  senderKey: string;
  senderId: number | null;
  isSystem: boolean;
  messages: ChatMessage[];
}

interface Props {
  group: GroupedMessages;
  currentUserId: number;
  otherUser: ChatUser | null;
}

export function ChatMessageGroupItem({ group, currentUserId, otherUser }: Props) {
  const { t } = useTranslation();

  if (group.isSystem) {
    return (
      <MessageScrollerItem>
        <div className="flex justify-center py-1">
          <span className="max-w-[85%] rounded-full bg-muted/70 px-3 py-1 text-center text-xs text-muted-foreground">
            {group.messages[0]?.body}
          </span>
        </div>
      </MessageScrollerItem>
    );
  }

  const isMine = group.senderId !== null && group.senderId === currentUserId;
  const sender = isMine
    ? null
    : group.messages[0]?.sender || {
        id: otherUser?.id || 0,
        name: otherUser?.name || t("chat.messages.user_fallback"),
        avatar: otherUser?.avatar,
        color: otherUser?.color,
      };

  return (
    <MessageScrollerItem>
      <MessageGroup className={isMine ? "items-end" : "items-start"}>
        {group.messages.map((message, msgIdx) => (
          <ChatMessageBubble
            key={message.id}
            message={message}
            isMine={isMine}
            isFirstInGroup={msgIdx === 0}
            isLastInGroup={msgIdx === group.messages.length - 1}
            sender={sender}
          />
        ))}
      </MessageGroup>
    </MessageScrollerItem>
  );
}
