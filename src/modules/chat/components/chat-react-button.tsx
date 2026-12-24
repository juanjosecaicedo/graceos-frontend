"use client";

import { useState } from "react";
import { SmilePlusIcon } from "lucide-react";
import { cn } from "cn";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChatReactMore } from "./chat-react-more";
import { useReactToMessage } from "../hooks/useReactToMessage";
import { myReaction, QUICK_REACTIONS } from "../utils/reactions";
import type { ChatMessage } from "../types";

interface Props {
  message: ChatMessage;
  conversationId: number;
  className: string;
}

/** La barra de reacciones rápidas y el «+»; tocar la propia la quita. */
export function ChatReactButton({ message, conversationId, className }: Props) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const react = useReactToMessage(conversationId);
  const mine = myReaction(message.reactions, user?.id ?? 0);
  const pick = (emoji: string) => {
    setOpen(false);
    react.mutate({ message, emoji: emoji === mine ? null : emoji });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="icon" title={t("chat.reactions.react")}
          aria-label={t("chat.reactions.react")} className={className}>
          <SmilePlusIcon className="size-4.5" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" className="w-auto rounded-full p-1.5 shadow-xl">
        <div role="toolbar" aria-label={t("chat.reactions.title")} className="flex items-center gap-0.5">
          {QUICK_REACTIONS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => pick(emoji)}
              aria-pressed={emoji === mine}
              aria-label={t(emoji === mine ? "chat.reactions.remove_with" : "chat.reactions.react_with", { emoji })}
              className={cn(
                "grid size-11 place-items-center rounded-full text-[26px] leading-none transition-transform hover:scale-110 hover:bg-muted",
                emoji === mine && "bg-primary/15",
              )}
            >
              {emoji}
            </button>
          ))}
          <ChatReactMore onPick={pick} />
        </div>
      </PopoverContent>
    </Popover>
  );
}
