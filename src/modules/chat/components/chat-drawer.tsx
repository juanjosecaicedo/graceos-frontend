"use client";

import { useState } from "react";
import { MessageSquareIcon, XIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ChatConversationList } from "./chat-conversation-list";
import { ChatWindow } from "./chat-window";
import { NewChatModal } from "./new-chat-modal";
import { useConversations } from "../hooks/useConversations";
import { useChatPresence } from "../hooks/useChatPresence";
import type { Conversation, ChatUser } from "../types";

export function ChatDrawer() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);

  const { isUserOnline } = useChatPresence();
  const {
    conversations,
    isLoading,
    totalUnreadCount,
    createConversation,
  } = useConversations(open ? activeConversation?.id : null);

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
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="relative size-9 rounded-full text-muted-foreground hover:text-foreground"
            title={t("chat.drawer.title_tooltip")}
            aria-label={t("chat.drawer.open_chat")}
          >
            <MessageSquareIcon className="size-5" />
            {totalUnreadCount > 0 ? (
              <span className="absolute -top-1 -right-1 flex min-w-4.5 h-4.5 px-1 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-xs ring-2 ring-background animate-in zoom-in-75">
                {totalUnreadCount > 99 ? "99+" : totalUnreadCount}
              </span>
            ) : null}
          </Button>
        </SheetTrigger>

        <SheetContent
          side="right"
          showCloseButton={false}
          className="sm:max-w-md md:max-w-lg p-0 gap-0 h-full flex flex-col border-l border-border/80 bg-background"
        >
          {/* Top Bar with Title and Close Button */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/60 bg-muted/20">
            <SheetTitle className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
              <MessageSquareIcon className="size-4 text-primary" />
              {t("chat.drawer.header_title")}
            </SheetTitle>
            <SheetClose asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                className="rounded-full text-muted-foreground hover:text-foreground"
              >
                <XIcon className="size-4" />
                <span className="sr-only">{t("chat.drawer.close")}</span>
              </Button>
            </SheetClose>
          </div>

          {/* Drawer Body: Switch between Conversation List and Active Chat Window */}
          <div className="flex-1 min-h-0 flex flex-col">
            {activeConversation ? (
              <ChatWindow
                conversation={activeConversation}
                isOnlineUser={isUserOnline}
                onBack={() => setActiveConversation(null)}
              />
            ) : (
              <ChatConversationList
                conversations={conversations}
                selectedId={null}
                onSelect={(conv) => setActiveConversation(conv)}
                onNewChat={() => setIsNewChatOpen(true)}
                isOnlineUser={isUserOnline}
                isLoading={isLoading}
              />
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* New Chat Modal */}
      <NewChatModal
        open={isNewChatOpen}
        onOpenChange={setIsNewChatOpen}
        onSelectUser={handleSelectUserFromModal}
        isOnlineUser={isUserOnline}
      />
    </>
  );
}
