"use client";

import type { ReactNode } from "react";
import { ArrowLeftIcon } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { ConversationAvatar } from "./conversation-avatar";
import { formatLastSeen } from "./chat-time-helper";
import { getConversationTitle, getSubjectMetaText } from "../utils/conversation-display";
import type { Conversation } from "../types";

interface ChatHeaderProps {
  conversation: Conversation;
  isOnline: boolean;
  isTyping?: boolean;
  onBack?: () => void;
  backClassName?: string;
  actions?: ReactNode;
}

export function ChatHeader({ conversation, isOnline, isTyping, onBack, backClassName, actions }: ChatHeaderProps) {
  const { t, locale } = useTranslation();

  const user = conversation.other_user;
  const isSubject = conversation.type === "subject" || !user;
  const title = getConversationTitle(conversation, t("chat.messages.conversation"));
  const subjectSubtitle =
    getSubjectMetaText(conversation, locale, (count) =>
      t("chat.subject.people_count", { count }),
    ) || t("chat.subject.group_chat");
  const lastSeenText = user ? formatLastSeen(user.last_seen_at, isOnline, t, locale) : "";

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b px-4">
      {onBack ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onBack}
          aria-label={t("chat.header.back")}
          className={cn("-ml-2 size-11 shrink-0 text-foreground", backClassName)}
        >
          <ArrowLeftIcon className="size-5" aria-hidden="true" />
        </Button>
      ) : null}

      <ConversationAvatar conversation={conversation} />

      <div className="flex flex-col min-w-0">
        <h2 className="truncate text-base font-semibold leading-tight text-foreground">{title}</h2>
        <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground" aria-live="polite">
          {isTyping ? (
            <span className="font-medium text-primary">{t("chat.header.typing")}</span>
          ) : isSubject ? (
            <span className="truncate">{subjectSubtitle}</span>
          ) : isOnline ? (
            <span className="font-medium text-primary">{t("chat.presence.online")}</span>
          ) : (
            <span className="truncate">{lastSeenText}</span>
          )}
        </div>
      </div>
      {actions}
    </header>
  );
}
