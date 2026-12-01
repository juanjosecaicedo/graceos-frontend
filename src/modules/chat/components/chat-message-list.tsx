"use client";

import { useMemo } from "react";
import { Loader2Icon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import {
  MessageScrollerProvider,
  MessageScroller,
  MessageScrollerViewport,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerButton,
} from "@/components/ui/message-scroller";
import { Button } from "@/components/ui/button";
import { ChatAvatar } from "./chat-avatar";
import { ChatEmptyMessages } from "./chat-empty-messages";
import { ChatMessageGroupItem, type GroupedMessages } from "./chat-message-group";
import { getMessageSenderKey } from "../utils/conversation-display";
import type { ChatMessage, Conversation } from "../types";

interface ChatMessageListProps {
  messages: ChatMessage[];
  currentUserId: number;
  conversation: Conversation;
  isLoading?: boolean;
  hasOlderMessages?: boolean;
  isFetchingOlderMessages?: boolean;
  onFetchOlderMessages?: () => void;
  isOtherUserTyping?: boolean;
}

export function ChatMessageList({
  messages, currentUserId, conversation, isLoading, hasOlderMessages,
  isFetchingOlderMessages, onFetchOlderMessages, isOtherUserTyping,
}: ChatMessageListProps) {
  const { t } = useTranslation();
  const otherUser = conversation.other_user;

  const messageGroups = useMemo<GroupedMessages[]>(() => {
    if (!messages?.length) return [];
    const first = messages[0];
    const groups: GroupedMessages[] = [{
      senderKey: getMessageSenderKey(first),
      senderId: first.sender_id,
      isSystem: first.type === "system",
      messages: [first],
    }];
    for (let i = 1; i < messages.length; i++) {
      const msg = messages[i];
      const prev = messages[i - 1];
      const key = getMessageSenderKey(msg);
      const prevKey = groups[groups.length - 1].senderKey;
      const within2Min = new Date(msg.created_at).getTime() - new Date(prev.created_at).getTime() < 120000;
      if (msg.type !== "system" && prev.type !== "system" && key === prevKey && within2Min) {
        groups[groups.length - 1].messages.push(msg);
      } else {
        groups.push({ senderKey: key, senderId: msg.sender_id, isSystem: msg.type === "system", messages: [msg] });
      }
    }
    return groups;
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <Loader2Icon className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (messages.length === 0) return <ChatEmptyMessages conversation={conversation} />;

  return (
    <MessageScrollerProvider>
      <MessageScroller className="flex-1 min-h-0 bg-background/50">
        <MessageScrollerViewport className="p-4">
          <MessageScrollerContent className="gap-4 pb-2">
            {hasOlderMessages ? (
              <div className="flex justify-center my-2">
                <Button type="button" variant="outline" size="xs" onClick={onFetchOlderMessages} disabled={isFetchingOlderMessages} className="rounded-full text-xs text-muted-foreground hover:text-foreground">
                  {isFetchingOlderMessages ? <><Loader2Icon className="size-3 animate-spin mr-1.5" />{t("chat.messages.loading_older")}</> : t("chat.messages.load_older")}
                </Button>
              </div>
            ) : null}

            {messageGroups.map((group) => (
              <ChatMessageGroupItem key={`${group.senderKey}-${group.messages[0].id}`} group={group} currentUserId={currentUserId} otherUser={otherUser} />
            ))}

            {isOtherUserTyping && otherUser ? (
              <MessageScrollerItem>
                <div className="flex items-center gap-2 pl-2 text-xs text-muted-foreground animate-pulse">
                  <ChatAvatar name={otherUser.name} avatarUrl={otherUser.avatar} color={otherUser.color} size="sm" />
                  <span>{t("chat.messages.is_typing", { name: otherUser.name })}</span>
                </div>
              </MessageScrollerItem>
            ) : null}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton direction="end" className="shadow-lg border border-border/60" />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
