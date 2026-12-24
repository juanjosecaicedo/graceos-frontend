"use client";

import { useState } from "react";
import { cn } from "cn";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { ChatAvatar } from "./chat-avatar";
import { useReactToMessage } from "../hooks/useReactToMessage";
import { isMyReaction } from "../utils/reactions";
import type { ChatMessage } from "../types";
import type { ChatReactionGroup } from "../types/reaction";

interface Props {
  message: ChatMessage;
  conversationId: number;
  groups: ChatReactionGroup[];
}

/** Quién reaccionó, por emoji; la fila propia quita la reacción. */
export function ChatReactionDetails({ message, conversationId, groups }: Props) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const react = useReactToMessage(conversationId);
  const [tab, setTab] = useState<string | null>(null);
  const me = user?.id ?? 0;
  const people = (message.reactions ?? [])
    .filter((r) => tab === null || r.emoji === tab)
    .sort((a, b) => Number(isMyReaction(b, me)) - Number(isMyReaction(a, me)));
  const tabs: Array<{ key: string | null; label: string }> = [
    { key: null, label: t("chat.reactions.all", { count: message.reactions?.length ?? 0 }) },
    ...groups.map((g) => ({ key: g.emoji, label: `${g.emoji} ${g.count}` })),
  ];

  return (
    <div>
      <div role="tablist" aria-label={t("chat.reactions.title")} className="flex gap-1.5 overflow-x-auto border-b p-2">
        {tabs.map((item) => (
          <button key={item.key ?? "all"} type="button" role="tab" aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={cn("h-9 shrink-0 rounded-full px-3 text-sm font-semibold",
              tab === item.key ? "bg-primary/15 text-primary" : "bg-muted text-foreground/80")}>
            {item.label}
          </button>
        ))}
      </div>
      <ul className="max-h-72 overflow-y-auto py-1">
        {people.map((r) => {
          const mine = isMyReaction(r, me);
          return (
            <li key={`${r.type}-${r.id}`}>
              <button type="button" disabled={!mine} onClick={() => react.mutate({ message, emoji: null })}
                className="flex min-h-14 w-full items-center gap-3 px-4 py-1.5 text-left enabled:hover:bg-muted">
                <ChatAvatar name={r.name} avatarUrl={r.avatar} color={r.color} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{mine ? t("chat.reply.you") : r.name}</span>
                  {mine ? <span className="block text-xs text-muted-foreground">{t("chat.reactions.tap_to_remove")}</span> : null}
                </span>
                <span className="text-2xl">{r.emoji}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
