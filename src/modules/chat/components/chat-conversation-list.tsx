"use client";

import { useState } from "react";
import { SearchIcon, MessageSquarePlusIcon, Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChatAvatar } from "./chat-avatar";
import { formatConversationTime } from "./chat-time-helper";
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
  conversations,
  selectedId,
  onSelect,
  onNewChat,
  isOnlineUser,
  isLoading,
}: ChatConversationListProps) {
  const [filter, setFilter] = useState("");

  const filtered = conversations.filter((c) => {
    if (!filter.trim()) return true;
    const query = filter.toLowerCase();
    const nameMatch = c.other_user?.name.toLowerCase().includes(query);
    const emailMatch = c.other_user?.email.toLowerCase().includes(query);
    const lastMsgMatch = c.latest_message?.body?.toLowerCase().includes(query);
    return nameMatch || emailMatch || lastMsgMatch;
  });

  return (
    <div className="flex flex-col h-full bg-background/80 border-r border-border/60">
      {/* Header & New chat action */}
      <div className="flex items-center justify-between p-3 border-b border-border/60">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          Mensajes
        </h2>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onNewChat}
          className="gap-1.5 h-8 text-xs font-medium rounded-full shadow-2xs"
        >
          <MessageSquarePlusIcon className="size-4 text-primary" />
          <span>Nuevo</span>
        </Button>
      </div>

      {/* Search Input */}
      <div className="p-3 pb-2">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Buscar conversación..."
            className="pl-9 h-9 text-xs bg-muted/40 rounded-xl"
          />
        </div>
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-1">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <Loader2Icon className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center text-xs text-muted-foreground">
            {filter ? (
              "No se encontraron conversaciones coincidentes."
            ) : (
              <>
                <p className="font-medium text-foreground">
                  No tienes conversaciones aún
                </p>
                <p className="mt-1">
                  Inicia un chat con cualquier colega o pastor pulsando "Nuevo".
                </p>
              </>
            )}
          </div>
        ) : (
          filtered.map((conv) => {
            const isSelected = selectedId === conv.id;
            const other = conv.other_user;
            const isOnline = other ? isOnlineUser(other.id) : false;
            const hasUnread = (conv.unread_count || 0) > 0;

            const preview =
              conv.latest_message?.body ||
              (conv.latest_message?.attachments?.length
                ? "📎 Archivo adjunto"
                : "Conversación iniciada");

            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelect(conv)}
                className={`flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-all ${
                  isSelected
                    ? "bg-primary/10 text-primary border border-primary/20 shadow-2xs"
                    : "hover:bg-muted/60 text-foreground"
                }`}
              >
                <ChatAvatar
                  name={other?.name}
                  avatarUrl={other?.avatar}
                  color={other?.color}
                  isOnline={isOnline}
                  size="default"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span
                      className={`truncate text-sm ${
                        hasUnread ? "font-bold text-foreground" : "font-medium"
                      }`}
                    >
                      {other?.name || "Conversación"}
                    </span>
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      {formatConversationTime(conv.last_message_at)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={`truncate text-xs ${
                        hasUnread
                          ? "font-semibold text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {preview}
                    </p>

                    {hasUnread ? (
                      <span className="inline-flex min-w-5 h-5 px-1.5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-xs animate-in zoom-in-75">
                        {conv.unread_count > 99 ? "99+" : conv.unread_count}
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
