"use client";

import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { ChatHeader } from "./chat-header";
import { ChatMessageList } from "./chat-message-list";
import { ChatInputBar } from "./chat-input-bar";
import { useChatMessages } from "../hooks/useChatMessages";
import type { Conversation } from "../types";

interface ChatWindowProps {
  conversation: Conversation | null;
  isOnlineUser: (userId: number) => boolean;
  onBack?: () => void;
}

export function ChatWindow({
  conversation,
  isOnlineUser,
  onBack,
}: ChatWindowProps) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const conversationId = conversation?.id ?? null;
  const otherUser = conversation?.other_user ?? null;
  const isOnline = otherUser ? isOnlineUser(otherUser.id) : false;

  const {
    messages,
    isLoading,
    fetchOlderMessages,
    hasOlderMessages,
    isFetchingOlderMessages,
    sendMessage,
    isOtherUserTyping,
    sendTypingWhisper,
  } = useChatMessages(conversationId);

  if (!conversation) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center bg-muted/10">
        <div className="size-16 rounded-full bg-muted flex items-center justify-center text-muted-foreground mb-4">
          💬
        </div>
        <h3 className="text-base font-semibold text-foreground">
          {t("chat.window.empty_title")}
        </h3>
        <p className="mt-1 text-xs text-muted-foreground max-w-sm">
          {t("chat.window.empty_desc")}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col h-full overflow-hidden bg-background">
      {/* Header */}
      <ChatHeader user={otherUser} isOnline={isOnline} onBack={onBack} />

      {/* Message History */}
      <ChatMessageList
        messages={messages}
        currentUserId={user?.id || 0}
        otherUser={otherUser}
        isLoading={isLoading}
        hasOlderMessages={hasOlderMessages}
        isFetchingOlderMessages={isFetchingOlderMessages}
        onFetchOlderMessages={fetchOlderMessages}
        isOtherUserTyping={isOtherUserTyping}
      />

      {/* Input bar */}
      <ChatInputBar
        onSendMessage={sendMessage}
        onTyping={sendTypingWhisper}
        disabled={isLoading}
      />
    </div>
  );
}
