"use client";

import { useState } from "react";
import { BarChart3Icon } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { ChatPollOption } from "./chat-poll-option";
import { ChatPollVotesDialog } from "./chat-poll-votes-dialog";
import { useVotePoll } from "../hooks/useVotePoll";
import { myOptionIds, toggleOption, votersCount } from "../utils/polls";
import type { ChatMessage } from "../types";
import type { ChatPoll } from "../types/poll";

/** Una encuesta dentro del chat: votar tocando una opción y ver quién votó. */
export function ChatPollCard({ message, poll }: { message: ChatMessage; poll: ChatPoll }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const vote = useVotePoll(message.conversation_id);
  const mine = myOptionIds(poll, user?.id ?? 0);
  const voters = votersCount(poll);

  return (
    <div className="mr-auto w-full min-w-60 max-w-sm">
      <p className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
        <BarChart3Icon className="size-3.5" aria-hidden="true" />
        {t(poll.allows_multiple ? "chat.poll.multiple" : "chat.poll.single")}
      </p>
      <p className="mb-2 font-heading text-base font-bold wrap-anywhere">{poll.question}</p>
      <div role={poll.allows_multiple ? "group" : "radiogroup"} aria-label={poll.question}>
        {poll.options.map((option) => (
          <ChatPollOption
            key={option.id}
            option={option}
            mine={mine.includes(option.id)}
            multiple={poll.allows_multiple}
            voters={voters}
            onToggle={() => vote.mutate({ messageId: message.id, poll, optionIds: toggleOption(poll, mine, option.id) })}
          />
        ))}
      </div>
      <button
        type="button" onClick={() => setIsOpen(true)}
        className="mt-1.5 w-full border-t border-foreground/10 pt-2 text-sm font-semibold text-primary hover:underline"
      >
        {t("chat.poll.see_votes", { count: voters })}
      </button>
      <ChatPollVotesDialog poll={poll} voters={voters} open={isOpen} onOpenChange={setIsOpen} />
    </div>
  );
}
