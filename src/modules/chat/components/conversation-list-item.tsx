"use client";

import { cn } from "cn";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { ConversationAvatar } from "./conversation-avatar";
import { formatConversationTime } from "./chat-time-helper";
import { getConversationTitle, getSubjectMetaText, isTeamChannel } from "../utils/conversation-display";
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
  const isGroup = conv.type !== "direct";
  const title = getConversationTitle(conv, t("chat.messages.conversation"));
  const groupMeta = getSubjectMetaText(conv, locale, (count) =>
    t("chat.subject.people_count", { count }),
  );
  const lastMsg = conv.latest_message;
  const isMine = lastMsg?.sender_id != null && lastMsg.sender_id === user?.id;

  const unreadCount = conv.unread_count || 0;
  const prefix = lastMsg?.is_deleted
    ? ""
    : isMine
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
      <ConversationAvatar conversation={conv} isOnline={isOnline} />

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
            {lastMsg ? `${prefix}${isMine && lastMsg.is_deleted ? t("chat.delete.notice_mine") : getMessageExcerpt(lastMsg, t)}` : t(isTeamChannel(conv) ? "chat.team.no_messages" : "chat.list.started_preview")}
          </span>
          {conv.unread_mentions ? (
            // Como en WhatsApp: una @ mientras haya sin leer un mensaje que te menciona.
            <span title={t("chat.mention.unread")} aria-label={t("chat.mention.unread")}
              className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">@</span>
          ) : null}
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
