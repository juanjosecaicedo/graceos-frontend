"use client";

import { cn } from "cn";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChatReactionDetails } from "./chat-reaction-details";
import { groupReactions } from "../utils/reactions";
import type { ChatMessage } from "../types";

interface Props {
  message: ChatMessage;
  conversationId: number;
}

/** La pastilla bajo la burbuja: hasta 3 emojis y el total; abre quién reaccionó. */
export function ChatReactionChips({ message, conversationId }: Props) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const groups = groupReactions(message.reactions, user?.id ?? 0);
  if (!groups.length) return null;
  const total = message.reactions?.length ?? 0;
  const mine = groups.some((g) => g.mine);
  const summary = groups.map((g) => `${g.emoji} ${g.count}`).join(", ");

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={t("chat.reactions.summary", { summary })}
          className={cn(
            "relative z-10 -mt-2 mx-2 flex h-7 min-w-11 items-center gap-0.5 rounded-full border-[1.5px] bg-background px-2 text-[15px] shadow-sm",
            mine ? "border-primary bg-primary/10" : "border-background",
          )}
        >
          <span>{groups.slice(0, 3).map((g) => g.emoji).join("")}</span>
          {total > 1 ? <span className="text-xs font-semibold text-foreground/75 tabular-nums">{total}</span> : null}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        <ChatReactionDetails message={message} conversationId={conversationId} groups={groups} />
      </PopoverContent>
    </Popover>
  );
}
