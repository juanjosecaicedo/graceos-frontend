"use client";

import { useState } from "react";
import { Loader2Icon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { ConversationListHeader } from "./conversation-list-header";
import { ConversationListItem } from "./conversation-list-item";
import type { Conversation } from "../types";

interface ChatConversationListProps {
  conversations: Conversation[];
  selectedId: number | null;
  onSelect: (conversation: Conversation) => void;
  onNewChat: () => void;
  isOnlineUser: (userId: number) => boolean;
  isLoading?: boolean;
}

export function ChatConversationList({
  conversations, selectedId, onSelect, onNewChat, isOnlineUser, isLoading,
}: ChatConversationListProps) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState("");
  const [onlyUnread, setOnlyUnread] = useState(false);

  const filtered = conversations.filter((c) => {
    if (onlyUnread && !c.unread_count && c.id !== selectedId) return false;
    if (!filter.trim()) return true;
    const q = filter.toLowerCase();
    return (
      c.name?.toLowerCase().includes(q) ||
      c.other_user?.name.toLowerCase().includes(q) ||
      c.other_user?.email.toLowerCase().includes(q) ||
      c.latest_message?.body?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col h-full bg-background border-r">
      <ConversationListHeader
        filter={filter}
        onFilterChange={setFilter}
        onlyUnread={onlyUnread}
        onOnlyUnreadChange={setOnlyUnread}
        onNewChat={onNewChat}
      />

      <div className="flex-1 overflow-y-auto space-y-0.5 px-2 pb-3">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <Loader2Icon className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center text-sm text-muted-foreground">
            {filter || onlyUnread ? t("chat.list.no_results") : (
              <>
                <p className="font-medium text-foreground">{t("chat.list.empty_title")}</p>
                <p className="mt-1">{t("chat.list.empty_desc")}</p>
              </>
            )}
          </div>
        ) : (
          filtered.map((conv) => (
            <ConversationListItem
              key={conv.id}
              conversation={conv}
              isSelected={selectedId === conv.id}
              isOnline={conv.other_user ? isOnlineUser(conv.other_user.id) : false}
              onSelect={() => onSelect(conv)}
            />
          ))
        )}
      </div>
    </div>
  );
}
