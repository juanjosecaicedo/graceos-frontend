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
import type { ChatMessage, ChatUser } from "../types";

interface ChatMessageListProps {
  messages: ChatMessage[];
  currentUserId: number;
  otherUser: ChatUser | null;
  isLoading?: boolean;
  hasOlderMessages?: boolean;
  isFetchingOlderMessages?: boolean;
  onFetchOlderMessages?: () => void;
  isOtherUserTyping?: boolean;
}

export function ChatMessageList({
  messages, currentUserId, otherUser, isLoading, hasOlderMessages,
  isFetchingOlderMessages, onFetchOlderMessages, isOtherUserTyping,
}: ChatMessageListProps) {
  const { t } = useTranslation();

  const messageGroups = useMemo<GroupedMessages[]>(() => {
    if (!messages?.length) return [];
    const groups: GroupedMessages[] = [{ senderId: messages[0].sender_id, messages: [messages[0]] }];
    for (let i = 1; i < messages.length; i++) {
      const msg = messages[i];
      const prev = messages[i - 1];
      const within2Min = new Date(msg.created_at).getTime() - new Date(prev.created_at).getTime() < 120000;
      if (msg.sender_id === prev.sender_id && within2Min) {
        groups[groups.length - 1].messages.push(msg);
      } else {
        groups.push({ senderId: msg.sender_id, messages: [msg] });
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

  if (messages.length === 0) {
    return <ChatEmptyMessages otherUser={otherUser} />;
  }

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

            {messageGroups.map((group, idx) => (
              <ChatMessageGroupItem key={`grp-${idx}`} group={group} currentUserId={currentUserId} otherUser={otherUser} />
            ))}

            {isOtherUserTyping ? (
              <MessageScrollerItem>
                <div className="flex items-center gap-2 pl-2 text-xs text-muted-foreground animate-pulse">
                  <ChatAvatar name={otherUser?.name} avatarUrl={otherUser?.avatar} color={otherUser?.color} size="sm" />
                  <span>{t("chat.messages.is_typing", { name: otherUser?.name || "" })}</span>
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
