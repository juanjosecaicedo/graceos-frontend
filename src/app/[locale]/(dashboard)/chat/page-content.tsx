"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ChatConversationList } from "@/modules/chat/components/chat-conversation-list";
import { ChatWindow } from "@/modules/chat/components/chat-window";
import { NewChatModal } from "@/modules/chat/components/new-chat-modal";
import { getConversation } from "@/modules/chat/api/chatSubjectApi";
import { useConversations } from "@/modules/chat/hooks/useConversations";
import { useChatPresence } from "@/modules/chat/hooks/useChatPresence";
import { chatKeys } from "@/modules/chat/types/chat-keys";
import type { Conversation, ChatUser } from "@/modules/chat/types";

export default function ChatPage() {
  const searchParams = useSearchParams();
  const rawParam = searchParams.get("conversation");
  const requestedId = rawParam && /^\d+$/.test(rawParam) ? Number(rawParam) : null;

  const [selectedId, setSelectedId] = useState<number | null>(requestedId);
  const [pickedConv, setPickedConv] = useState<Conversation | null>(null);
  const [prevParamId, setPrevParamId] = useState<number | null>(requestedId);
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);

  if (requestedId !== prevParamId) {
    setPrevParamId(requestedId);
    if (requestedId) {
      setSelectedId(requestedId);
      setPickedConv(null);
    }
  }

  const { isUserOnline } = useChatPresence();
  const { conversations, isLoading, createConversation } = useConversations(selectedId);

  const listedConv = selectedId ? (conversations.find((c) => c.id === selectedId) ?? null) : null;
  const needFetch = Boolean(selectedId) && !listedConv && pickedConv?.id !== selectedId;
  const { data: fetchedConv } = useQuery({
    queryKey: chatKeys.conversation(selectedId ?? 0),
    queryFn: () => getConversation(selectedId!),
    enabled: needFetch,
    retry: false,
  });

  const activeConversation =
    listedConv ??
    (pickedConv?.id === selectedId ? pickedConv : null) ??
    (fetchedConv?.id === selectedId ? fetchedConv : null);

  const handleSelectUserFromModal = async (targetUser: ChatUser) => {
    try {
      const res = await createConversation(targetUser.id);
      if (res?.conversation) {
        setSelectedId(res.conversation.id);
        setPickedConv(res.conversation);
      }
    } catch {
      // Handled in mutation
    }
  };

  return (
    <div className="flex h-[calc(100vh-5.5rem)] overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs">
      <div
        className={`w-full md:w-80 lg:w-96 shrink-0 h-full ${
          activeConversation ? "hidden md:flex md:flex-col" : "flex flex-col"
        }`}
      >
        <ChatConversationList
          conversations={conversations}
          selectedId={activeConversation?.id ?? null}
          onSelect={(conv) => {
            setSelectedId(conv.id);
            setPickedConv(conv);
          }}
          onNewChat={() => setIsNewChatOpen(true)}
          isOnlineUser={isUserOnline}
          isLoading={isLoading}
        />
      </div>

      <div
        className={`flex-1 h-full min-w-0 ${
          activeConversation ? "flex flex-col" : "hidden md:flex md:flex-col"
        }`}
      >
        <ChatWindow
          conversation={activeConversation}
          isOnlineUser={isUserOnline}
          onBack={() => {
            setSelectedId(null);
            setPickedConv(null);
          }}
        />
      </div>

      <NewChatModal
        open={isNewChatOpen}
        onOpenChange={setIsNewChatOpen}
        onSelectUser={handleSelectUserFromModal}
        isOnlineUser={isUserOnline}
      />
    </div>
  );
}
