"use client";

import { CheckCheckIcon, FileIcon } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { ChatAvatar } from "./chat-avatar";
import { formatConversationTime } from "./chat-time-helper";
import type { Conversation } from "../types";

interface Props {
  conversation: Conversation;
  isSelected: boolean;
  isOnline: boolean;
  onSelect: () => void;
}

export function ConversationListItem({ conversation: conv, isSelected, isOnline, onSelect }: Props) {
  const { user } = useAuth();
  const { t } = useTranslation();
  const other = conv.other_user;
  const lastMsg = conv.latest_message;
  const isMine = lastMsg ? lastMsg.sender_id === user?.id : false;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group relative flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-all ${
        isSelected
          ? "bg-primary/10 text-foreground font-medium shadow-2xs border border-primary/20"
          : "hover:bg-muted/60 text-muted-foreground hover:text-foreground border border-transparent"
      }`}
    >
      <div className="relative shrink-0">
        <ChatAvatar name={other?.name} avatarUrl={other?.avatar} color={other?.color} size="default" />
        {isOnline ? (
          <span className="absolute bottom-0 right-0 size-3 rounded-full bg-emerald-500 ring-2 ring-background" />
        ) : null}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1 mb-0.5">
          <span className="truncate text-xs font-semibold text-foreground">{other?.name || "..."}</span>
          <span className="shrink-0 text-[10px] text-muted-foreground/75">
            {formatConversationTime(conv.last_message_at || conv.updated_at)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-1 min-w-0 text-[11px] text-muted-foreground truncate">
            {isMine && lastMsg ? (
              <CheckCheckIcon
                className={`size-3 shrink-0 ${lastMsg.is_read ? "text-sky-500 dark:text-sky-400" : "text-muted-foreground/60"}`}
              />
            ) : null}
            {lastMsg?.attachments?.length && !lastMsg.body ? (
              <span className="flex items-center gap-1 italic"><FileIcon className="size-3" /> {t("chat.notifications.attachment")}</span>
            ) : (
              <span className="truncate">{lastMsg?.body || "..."}</span>
            )}
          </div>

          {(conv.unread_count || 0) > 0 ? (
            <span className="flex size-4.5 px-1 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-2xs">
              {conv.unread_count}
            </span>
          ) : null}
        </div>
      </div>
    </button>
  );
}
