"use client";

import { useState } from "react";
import { ChatConversationList } from "@/modules/chat/components/chat-conversation-list";
import { ChatWindow } from "@/modules/chat/components/chat-window";
import { NewChatModal } from "@/modules/chat/components/new-chat-modal";
import { useConversations } from "@/modules/chat/hooks/useConversations";
import { useChatPresence } from "@/modules/chat/hooks/useChatPresence";
import type { Conversation, ChatUser } from "@/modules/chat/types";

export default function ChatPage() {
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);

  const { isUserOnline } = useChatPresence();
  const {
    conversations,
    isLoading,
    createConversation,
  } = useConversations(activeConversation?.id);

  const handleSelectUserFromModal = async (targetUser: ChatUser) => {
    try {
      const res = await createConversation(targetUser.id);
      if (res?.conversation) {
        setActiveConversation(res.conversation);
      }
    } catch {
      // Handled in mutation
    }
  };

  return (
    <div className="flex h-[calc(100vh-5.5rem)] overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs">
      {/* Sidebar: Conversation List */}
      <div
        className={`w-full md:w-80 lg:w-96 shrink-0 h-full ${
          activeConversation ? "hidden md:flex md:flex-col" : "flex flex-col"
        }`}
      >
        <ChatConversationList
          conversations={conversations}
          selectedId={activeConversation?.id ?? null}
          onSelect={(conv) => setActiveConversation(conv)}
          onNewChat={() => setIsNewChatOpen(true)}
          isOnlineUser={isUserOnline}
          isLoading={isLoading}
        />
      </div>

      {/* Main: Active Chat Window */}
      <div
        className={`flex-1 h-full min-w-0 ${
          activeConversation ? "flex flex-col" : "hidden md:flex md:flex-col"
        }`}
      >
        <ChatWindow
          conversation={activeConversation}
          isOnlineUser={isUserOnline}
          onBack={() => setActiveConversation(null)}
        />
      </div>

      {/* New Chat Modal */}
      <NewChatModal
        open={isNewChatOpen}
        onOpenChange={setIsNewChatOpen}
        onSelectUser={handleSelectUserFromModal}
        isOnlineUser={isUserOnline}
      />
    </div>
  );
}
