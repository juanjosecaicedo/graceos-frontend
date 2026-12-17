"use client";

import { UsersIcon } from "lucide-react";
import { cn } from "cn";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { ChatAvatar } from "./chat-avatar";
import { formatConversationTime } from "./chat-time-helper";
import { getConversationTitle, getSubjectMetaText } from "../utils/conversation-display";
import { getMessageExcerpt } from "../utils/message-quote";
import type { Conversation } from "../types";

interface Props {
  conversation: Conversation;
  isSelected: boolean;
  isOnline: boolean;
  onSelect: () => void;
}

export function ConversationListItem({ conversation: conv, isSelected, isOnline, onSelect }: Props) {
  const { user } = useAuth();
  const { t, locale } = useTranslation();
  const other = conv.other_user;
  const isGroup = conv.type !== "direct";
  const title = getConversationTitle(conv, t("chat.messages.conversation"));
  const groupMeta = getSubjectMetaText(conv, locale, (count) =>
    t("chat.subject.people_count", { count }),
  );
  const lastMsg = conv.latest_message;
  const isMine = lastMsg?.sender_id != null && lastMsg.sender_id === user?.id;

  const unreadCount = conv.unread_count || 0;
  const prefix = isMine
    ? t("chat.list.you_prefix")
    : isGroup && lastMsg?.sender
      ? `${lastMsg.sender.name.split(" ")[0]}: `
      : "";

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={isSelected ? "true" : undefined}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors",
        isSelected ? "bg-primary/10 dark:bg-primary/30" : "hover:bg-muted",
      )}
    >
      {isGroup ? (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <UsersIcon className="size-5" aria-hidden="true" />
        </span>
      ) : (
        <ChatAvatar name={other?.name || title} avatarUrl={other?.avatar} color={other?.color} isOnline={isOnline} size="lg" />
      )}

      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm font-semibold text-foreground">{title}</span>
          <span className={cn("shrink-0 text-xs", unreadCount ? "font-medium text-primary" : "text-muted-foreground")}>
            {formatConversationTime(conv.last_message_at || conv.updated_at, t)}
          </span>
        </span>

        {groupMeta ? <span className="truncate text-xs text-muted-foreground">{groupMeta}</span> : null}

        <span className="flex items-center justify-between gap-2">
          <span className={cn("truncate text-[13px]", unreadCount ? "font-semibold text-foreground" : "text-muted-foreground")}>
            {lastMsg ? `${prefix}${getMessageExcerpt(lastMsg, t)}` : t("chat.list.started_preview")}
          </span>
          {unreadCount > 0 ? (
            <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground">
              {unreadCount}
            </span>
          ) : null}
        </span>
      </span>
    </button>
  );
}
