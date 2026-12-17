"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { ChatDropOverlay } from "./chat-drop-overlay";
import { ChatHeader } from "./chat-header";
import { ChatInputBar } from "./chat-input-bar";
import { ChatMessageList } from "./chat-message-list";
import { useChatMessages } from "../hooks/useChatMessages";
import { useFileDrop } from "../hooks/useFileDrop";
import { usePendingFiles } from "../hooks/usePendingFiles";
import { registerOpenConversation } from "../utils/open-conversations";
import type { ChatMessage, Conversation } from "../types";

interface Props {
  conversation: Conversation;
  isOnlineUser: (userId: number) => boolean;
  onBack?: () => void;
  backClassName?: string;
}

export function ChatConversationPane({ conversation, isOnlineUser, onBack, backClassName }: Props) {
  const { user } = useAuth();
  const currentUserId = user?.id || 0;
  const chat = useChatMessages(conversation.id);
  const { pendingFiles, addFiles, removeFiles } = usePendingFiles();
  const { isDragging, dropHandlers } = useFileDrop(addFiles);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  useEffect(() => registerOpenConversation(conversation.id), [conversation.id]);
  const cancelReply = useCallback(() => setReplyTo(null), []);

  return (
    <div
      className="relative flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background"
      {...dropHandlers}
    >
      <ChatHeader
        conversation={conversation}
        isOnline={conversation.other_user ? isOnlineUser(conversation.other_user.id) : false}
        isTyping={chat.isOtherUserTyping}
        onBack={onBack}
        backClassName={backClassName}
      />

      <ChatMessageList
        messages={chat.messages}
        currentUserId={currentUserId}
        conversation={conversation}
        isLoading={chat.isLoading}
        hasOlderMessages={chat.hasOlderMessages}
        isFetchingOlderMessages={chat.isFetchingOlderMessages}
        onFetchOlderMessages={chat.fetchOlderMessages}
        loadMessage={chat.loadMessage}
        onReply={setReplyTo}
      />

      <ChatInputBar
        currentUserId={currentUserId}
        pendingFiles={pendingFiles}
        onAddFiles={addFiles}
        onRemoveFiles={removeFiles}
        replyTo={replyTo}
        onCancelReply={cancelReply}
        onSendMessage={chat.sendMessage}
        onTyping={chat.sendTypingWhisper}
        disabled={chat.isLoading}
      />

      {isDragging ? <ChatDropOverlay conversation={conversation} /> : null}
    </div>
  );
}
