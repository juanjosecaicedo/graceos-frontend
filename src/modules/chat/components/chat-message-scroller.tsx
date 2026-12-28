"use client";

import { useMemo } from "react";
import { useTranslation } from "@/context/i18n-context";
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { ChatLoadOlder } from "./chat-load-older";
import { ChatMessageRow } from "./chat-message-row";
import { ChatPinnedBar } from "./chat-pinned-bar";
import { ChatScrollToEnd } from "./chat-scroll-to-end";
import { useJumpToMessage } from "../hooks/useJumpToMessage";
import { useNewMessages } from "../hooks/useNewMessages";
import { usePins } from "../hooks/usePins";
import { buildMessageRows } from "../utils/message-rows";
import type { ChatMessage, Conversation } from "../types";

export interface ChatMessageScrollerProps {
  messages: ChatMessage[];
  currentUserId: number;
  conversation: Conversation;
  hasOlderMessages?: boolean;
  isFetchingOlderMessages?: boolean;
  onFetchOlderMessages: () => void;
  loadMessage: (id: number) => Promise<boolean>;
  onReply: (message: ChatMessage) => void;
}

export function ChatMessageScroller({
  messages, currentUserId, conversation, hasOlderMessages, isFetchingOlderMessages,
  onFetchOlderMessages, loadMessage, onReply,
}: ChatMessageScrollerProps) {
  const { t } = useTranslation();
  const { newCount, dividerId } = useNewMessages(messages, currentUserId);
  const { highlightedId, jumpToMessage } = useJumpToMessage(loadMessage);
  const hasPins = !!usePins(conversation.id).data?.pinned.length;
  const rows = useMemo(() => buildMessageRows(messages, dividerId), [messages, dividerId]);

  return (
    <MessageScroller className="@container flex-1">
      <MessageScrollerViewport
        aria-label={t("chat.messages.conversation")}
        className={hasPins ? "px-3 pt-16 pb-4 @2xl:px-7" : "px-3 py-4 @2xl:px-7"}
      >
        {/* Fuera del contenido: la librería compara su primer hijo para conservar la posición. */}
        {hasOlderMessages ? (
          <ChatLoadOlder isLoading={isFetchingOlderMessages} onLoad={onFetchOlderMessages} />
        ) : null}

        <MessageScrollerContent className="mx-auto w-full max-w-4xl gap-0">
          {rows.map((row) => (
            <ChatMessageRow
              key={row.message.id}
              row={row}
              conversation={conversation}
              currentUserId={currentUserId}
              hasDivider={row.message.id === dividerId}
              isHighlighted={row.message.id === highlightedId}
              onReply={onReply}
              onJumpTo={jumpToMessage}
            />
          ))}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      <ChatPinnedBar conversationId={conversation.id} onJumpTo={jumpToMessage} />
      <ChatScrollToEnd newCount={newCount} />
    </MessageScroller>
  );
}
