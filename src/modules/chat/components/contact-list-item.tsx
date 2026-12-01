"use client";

import { useTranslation } from "@/context/i18n-context";
import { ChatAvatar } from "./chat-avatar";
import { formatLastSeen } from "./chat-time-helper";
import type { ChatUser } from "../types";

interface Props {
  contact: ChatUser;
  isOnline: boolean;
  onSelect: () => void;
}

export function ContactListItem({ contact, isOnline, onSelect }: Props) {
  const { t, locale } = useTranslation();
  const lastSeen = formatLastSeen(contact.last_seen_at, isOnline, t, locale);
  const churchName = contact.churches?.[0]?.name;

  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex w-full items-center gap-3 rounded-lg p-2.5 text-left transition-colors hover:bg-muted/70 focus:bg-muted/70 focus:outline-hidden"
    >
      <ChatAvatar
        name={contact.name}
        avatarUrl={contact.avatar}
        color={contact.color}
        isOnline={isOnline}
        size="default"
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1">
          <span className="truncate text-sm font-medium text-foreground">{contact.name}</span>
          {isOnline ? (
            <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
              {t("chat.presence.online")}
            </span>
          ) : (
            <span className="text-[10px] text-muted-foreground shrink-0">{lastSeen}</span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground truncate">
          <span className="truncate">{contact.email}</span>
          {churchName ? (
            <>
              <span>•</span>
              <span className="truncate text-primary/80 font-medium">{churchName}</span>
            </>
          ) : null}
        </div>
      </div>
    </button>
  );
}

