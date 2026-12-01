"use client";

import { ArrowLeftIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { ChatAvatar } from "./chat-avatar";
import { formatLastSeen } from "./chat-time-helper";
import type { ChatUser } from "../types";

interface ChatHeaderProps {
  user: ChatUser | null;
  isOnline: boolean;
  onBack?: () => void;
}

export function ChatHeader({ user, isOnline, onBack }: ChatHeaderProps) {
  const { t, locale } = useTranslation();

  if (!user) {
    return (
      <header className="flex h-14 items-center border-b border-border/60 px-4 bg-background/90 backdrop-blur-md">
        <p className="text-sm text-muted-foreground">{t("chat.header.select_conversation")}</p>
      </header>
    );
  }

  const lastSeenText = formatLastSeen(user.last_seen_at, isOnline, t, locale);

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border/60 px-4 bg-background/90 backdrop-blur-md">
      {onBack ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onBack}
          className="shrink-0 -ml-1 text-muted-foreground hover:text-foreground md:hidden"
        >
          <ArrowLeftIcon className="size-4" />
        </Button>
      ) : null}

      <ChatAvatar
        name={user.name}
        avatarUrl={user.avatar}
        color={user.color}
        isOnline={isOnline}
        size="default"
      />

      <div className="flex flex-col min-w-0">
        <h2 className="truncate text-sm font-semibold leading-tight text-foreground">
          {user.name}
        </h2>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {isOnline ? (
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
