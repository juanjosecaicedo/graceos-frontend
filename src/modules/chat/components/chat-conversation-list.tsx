"use client";

import { useState } from "react";
import { SearchIcon, MessageSquarePlusIcon, Loader2Icon, CheckCheckIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { useAuth } from "@/context/auth-context";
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
  const { t } = useTranslation();
  const { user } = useAuth();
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
          {t("chat.list.title")}
        </h2>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onNewChat}
          className="gap-1.5 h-8 text-xs font-medium rounded-full shadow-2xs"
        >
          <MessageSquarePlusIcon className="size-4 text-primary" />
          <span>{t("chat.list.new_chat")}</span>
        </Button>
      </div>

      {/* Search Input */}
      <div className="p-3 pb-2">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={t("chat.list.search_placeholder")}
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
              t("chat.list.no_results")
            ) : (
              <>
                <p className="font-medium text-foreground">
                  {t("chat.list.empty_title")}
                </p>
                <p className="mt-1">
                  {t("chat.list.empty_desc")}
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
            const isLatestMine = Boolean(
              user?.id && conv.latest_message && conv.latest_message.sender_id === user.id
            );
            const isReadByOther = Boolean(conv.latest_message?.is_read);

            const preview =
              conv.latest_message?.body ||
              (conv.latest_message?.attachments?.length
                ? t("chat.list.attachment_preview")
                : t("chat.list.started_preview"));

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
                      {other?.name || t("chat.messages.conversation")}
                    </span>
                    <span className="text-[11px] text-muted-foreground shrink-0">
                      {formatConversationTime(conv.last_message_at, t)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 min-w-0">
                      {isLatestMine && (
                        <CheckCheckIcon
                          className={`size-3.5 shrink-0 ${
                            isReadByOther
                              ? "text-sky-500 dark:text-sky-400"
                              : "text-muted-foreground/60"
                          }`}
                        />
                      )}
                      <p
                        className={`truncate text-xs ${
                          hasUnread
                            ? "font-semibold text-foreground"
                            : "text-muted-foreground"
                        }`}
                      >
                        {preview}
                      </p>
                    </div>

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
