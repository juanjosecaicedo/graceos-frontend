"use client";

import { useEffect, useState } from "react";
import { cn } from "cn";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { useTranslation } from "@/context/i18n-context";
import { ChatConversationList } from "@/modules/chat/components/chat-conversation-list";
import { ChatWindow } from "@/modules/chat/components/chat-window";
import { NewChatModal } from "@/modules/chat/components/new-chat-modal";
import { useChatPresence } from "@/modules/chat/hooks/useChatPresence";
import { useSelectedConversation } from "@/modules/chat/hooks/useSelectedConversation";
import type { ChatUser } from "@/modules/chat/types";

export default function ChatPage() {
  const { t } = useTranslation();
  const { setBreadcrumbs } = useBreadcrumbs();
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const { isUserOnline } = useChatPresence();
  const { conversations, isLoading, createConversation, activeConversation, selectConversation } =
    useSelectedConversation();

  const breadcrumb = t("page_titles.chat");
  useEffect(() => setBreadcrumbs([{ label: breadcrumb }]), [breadcrumb, setBreadcrumbs]);

  const handleSelectUser = async (targetUser: ChatUser) => {
    try {
      const res = await createConversation(targetUser.id);
      if (res?.conversation) selectConversation(res.conversation);
    } catch {
      // Handled in mutation
    }
  };

  // Ocupa todo el espacio bajo la cabecera (h-14), sin el margen del panel.
  return (
    <div className="-m-4 flex h-[calc(100dvh-3.5rem)] overflow-hidden bg-background">
      <div
        className={cn("h-full w-full shrink-0 flex-col md:flex md:w-72 lg:w-80", activeConversation ? "hidden" : "flex")}
      >
        <ChatConversationList
          conversations={conversations}
          selectedId={activeConversation?.id ?? null}
          onSelect={selectConversation}
          onNewChat={() => setIsNewChatOpen(true)}
          isOnlineUser={isUserOnline}
          isLoading={isLoading}
        />
      </div>

      <div className={cn("h-full min-w-0 flex-1 flex-col md:flex", activeConversation ? "flex" : "hidden")}>
        <ChatWindow
          conversation={activeConversation}
          isOnlineUser={isUserOnline}
          onBack={() => selectConversation(null)}
          backClassName="md:hidden"
        />
      </div>

      <NewChatModal
        open={isNewChatOpen}
        onOpenChange={setIsNewChatOpen}
        onSelectUser={handleSelectUser}
        isOnlineUser={isUserOnline}
      />
    </div>
  );
}
