"use client";

import { ArrowLeftIcon, UsersIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { ChatAvatar } from "./chat-avatar";
import { formatLastSeen } from "./chat-time-helper";
import { getConversationTitle, getSubjectMetaText } from "../utils/conversation-display";
import type { Conversation } from "../types";

interface ChatHeaderProps {
  conversation: Conversation | null;
  isOnline: boolean;
  onBack?: () => void;
}

export function ChatHeader({ conversation, isOnline, onBack }: ChatHeaderProps) {
  const { t, locale } = useTranslation();

  if (!conversation) {
    return (
      <header className="flex h-14 items-center border-b border-border/60 px-4 bg-background/90 backdrop-blur-md">
        <p className="text-sm text-muted-foreground">{t("chat.header.select_conversation")}</p>
      </header>
    );
  }

  const user = conversation.other_user;
  const isSubject = conversation.type === "subject" || !user;
  const title = getConversationTitle(conversation, t("chat.messages.conversation"));
  const subjectSubtitle =
    getSubjectMetaText(conversation, locale, (count) =>
      t("chat.subject.people_count", { count }),
    ) || t("chat.subject.group_chat");
  const lastSeenText = user ? formatLastSeen(user.last_seen_at, isOnline, t, locale) : "";

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border/60 px-4 bg-background/90 backdrop-blur-md">
      {onBack ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onBack}
          aria-label={t("chat.header.back")}
          className="shrink-0 -ml-1 text-muted-foreground hover:text-foreground md:hidden"
        >
          <ArrowLeftIcon className="size-4" />
        </Button>
      ) : null}

      {isSubject ? (
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <UsersIcon className="size-4" />
        </div>
      ) : (
        <ChatAvatar
          name={user.name}
          avatarUrl={user.avatar}
          color={user.color}
          isOnline={isOnline}
          size="default"
        />
      )}

      <div className="flex flex-col min-w-0">
        <h2 className="truncate text-sm font-semibold leading-tight text-foreground">{title}</h2>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {isSubject ? (
            <span className="truncate">{subjectSubtitle}</span>
          ) : isOnline ? (
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {t("chat.presence.online")}
            </span>
          ) : (
            <span className="truncate">{lastSeenText}</span>
          )}
        </div>
      </div>
    </header>
  );
}
